"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Cookies from "js-cookie";

/**
 * Google SSO Callback Page
 * 
 * This page handles the redirect from the backend after Google OAuth.
 * The backend redirects here with ?token=xxx&refresh_token=yyy
 * 
 * We store the tokens in cookies and localStorage, then redirect to dashboard.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    async function handleCallback() {
      const token = searchParams.get("token");
      const refreshToken = searchParams.get("refresh_token");
      const error = searchParams.get("error");

      if (error) {
        setStatus("error");
        setErrorMessage(decodeURIComponent(error));
        setTimeout(() => router.push("/login"), 3000);
        return;
      }

      if (!token || !refreshToken) {
        setStatus("error");
        setErrorMessage("Missing authentication tokens");
        setTimeout(() => router.push("/login"), 3000);
        return;
      }

      try {
        // Use the tokens to fetch user data from the backend
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
        
        // Validate the token and get user info + permissions
        const response = await fetch(`${apiUrl}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to validate token");
        }

        const userData = await response.json();

        // Store tokens in cookies for API client
        const cookieOptions: Cookies.CookieAttributes = {
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/",
          expires: 7, // 7 days
        };

        Cookies.set("access_token", token, cookieOptions);
        Cookies.set("refresh_token", refreshToken, cookieOptions);

        // Store user data and permissions in localStorage for the app
        if (userData.data) {
          localStorage.setItem("user", JSON.stringify(userData.data));
        }

        // Fetch permissions for this user's role
        // The /auth/me endpoint should return user with role, but we need permissions
        // Let's make another call to get the full login-like response
        const permResponse = await fetch(`${apiUrl}/users/${userData.data.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (permResponse.ok) {
          const permData = await permResponse.json();
          if (permData.data?.role) {
            localStorage.setItem("user", JSON.stringify({
              ...userData.data,
              role: permData.data.role,
            }));
          }
        }

        setStatus("success");
        
        // Small delay to show success message, then redirect
        setTimeout(() => {
          router.push("/dashboard");
        }, 500);
        
      } catch (err: any) {
        console.error("Auth callback error:", err);
        setStatus("error");
        setErrorMessage(err.message || "Authentication failed");
        setTimeout(() => router.push("/login"), 3000);
      }
    }

    handleCallback();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-950 via-purple-900 to-fuchsia-900">
      <div className="text-center">
        {status === "loading" && (
          <>
            <Loader2 className="h-12 w-12 animate-spin text-white mx-auto mb-4" />
            <h1 className="text-2xl font-semibold text-white">
              Completing sign in...
            </h1>
            <p className="text-white/70 mt-2">
              Please wait while we set up your session
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="h-12 w-12 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-white">
              Sign in successful!
            </h1>
            <p className="text-white/70 mt-2">
              Redirecting to dashboard...
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="h-12 w-12 rounded-full bg-red-500 flex items-center justify-center mx-auto mb-4">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-white">
              Sign in failed
            </h1>
            <p className="text-red-300 mt-2">
              {errorMessage || "An error occurred during sign in"}
            </p>
            <p className="text-white/70 mt-2">
              Redirecting to login page...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
