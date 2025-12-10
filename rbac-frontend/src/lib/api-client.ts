// src/lib/api-client.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";
import { getSession } from "next-auth/react";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// small helper: check valid *future* date
function getSafeExpiry(dateStr: string | undefined): Date | undefined {
  if (!dateStr) return undefined;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return undefined;
  if (d.getTime() <= Date.now()) return undefined;
  return d;
}

// Helper to get token from NextAuth session or cookies
async function getAuthToken(): Promise<string | null> {
  // For client-side, try NextAuth session first
  if (typeof window !== "undefined") {
    try {
      const session = await getSession();
      if (session?.accessToken) {
        return session.accessToken;
      }
    } catch (error) {
      console.log("[apiClient] Error getting session:", error);
    }
  }
  
  // Fallback to cookies
  const cookieToken = Cookies.get("access_token");
  if (cookieToken) {
    return cookieToken;
  }
  
  return null;
}

// Request interceptor: attach access_token from NextAuth session or cookies
apiClient.interceptors.request.use(
  async (config) => {
    const token = await getAuthToken();
    
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const url = (error?.config?.baseURL ?? "") + (error?.config?.url ?? "");

    // Only handle 401s for token refresh
    if (error?.response?.status === 401 && !originalRequest._retry) {
      // Don't try to refresh on login or refresh endpoints themselves
      if (url.includes("/auth/login") || url.includes("/auth/refresh")) {
        return Promise.reject(error);
      }

      const refreshToken = Cookies.get("refresh_token");

      if (!refreshToken) {
        // No refresh token -> clear auth and force login
        clearAuthAndRedirect();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Already refreshing -> queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (token && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // IMPORTANT: use apiClient so same baseURL/proxy is used
        const { data } = await apiClient.post("/auth/refresh", {
          refresh_token: refreshToken,
        });

        if (data?.status && data?.data?.token) {
          const newAccessToken: string = data.data.token;
          const safeExpiry = getSafeExpiry(data.data.expires_at);

          const cookieOptions: Cookies.CookieAttributes = {
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
          };

          if (safeExpiry) {
            cookieOptions.expires = safeExpiry;
          }

          Cookies.set("access_token", newAccessToken, cookieOptions);

          // Optionally update refresh_token if backend sends a new one
          if (data.data.refresh_token) {
            Cookies.set("refresh_token", data.data.refresh_token, {
              expires: 7,
              secure: process.env.NODE_ENV === "production",
              sameSite: "strict",
              path: "/",
            });
          }

          // Update original request header
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          }

          processQueue(null, newAccessToken);
          isRefreshing = false;

          // Retry original request
          return apiClient(originalRequest);
        } else {
          throw new Error("Invalid refresh response structure");
        }
      } catch (refreshError) {
        console.error("[apiClient] Token refresh failed:", refreshError);
        processQueue(refreshError, null);
        isRefreshing = false;
        clearAuthAndRedirect();
        return Promise.reject(refreshError);
      }
    }

    // Non-401 or already retried
    return Promise.reject(error);
  }
);

function clearAuthAndRedirect() {
  try {
    Cookies.remove("access_token", { path: "/" });
    Cookies.remove("refresh_token", { path: "/" });
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
      localStorage.removeItem("permissions");
      window.location.href = "/login";
    }
  } catch (e) {
    console.error("[apiClient] failed to clear auth:", e);
  }
}

export default apiClient;
