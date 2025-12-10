// auth.ts (root of project)
import NextAuth, { type DefaultSession, type User as NextAuthUser } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import type { Module, User, Role } from "@/types/auth.types";
import type { JWT } from "next-auth/jwt";

// Extend NextAuth types to include our custom fields
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string;
      role: Role;
      provider?: string;
    };
    permissions: Module[];
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
  }
}

interface ExtendedJWT extends JWT {
  id?: string;
  name?: string;
  email?: string;
  image?: string;
  role?: Role;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
  permissions?: Module[];
  provider?: string;
}

// Default permissions for SSO users (can be customized based on role)
const getDefaultPermissions = (role: string): Module[] => {
  // Viewer role gets NO permissions (empty array)
  if (role === "viewer") {
    return [];
  }

  const basePermissions: Module[] = [
    {
      module_name: "Dashboard",
      module_slug: "dashboard",
      permissions: [
        { permission_name: "View Dashboard", permission_slug: "view", route: "dashboard/view", is_allowed: true, is_Show_in_menu: true }
      ]
    }
  ];

  if (role === "admin") {
    return [
      ...basePermissions,
      {
        module_name: "Users",
        module_slug: "users",
        permissions: [
          { permission_name: "List Users", permission_slug: "getAll", route: "users/getAll", is_allowed: true, is_Show_in_menu: true },
          { permission_name: "Create User", permission_slug: "create", route: "users/create", is_allowed: true, is_Show_in_menu: false },
          { permission_name: "Update User", permission_slug: "update", route: "users/update", is_allowed: true, is_Show_in_menu: false },
          { permission_name: "Delete User", permission_slug: "delete", route: "users/delete", is_allowed: true, is_Show_in_menu: false },
        ]
      },
      {
        module_name: "Roles",
        module_slug: "roles",
        permissions: [
          { permission_name: "List Roles", permission_slug: "getAll", route: "roles/getAll", is_allowed: true, is_Show_in_menu: true },
          { permission_name: "Create Role", permission_slug: "create", route: "roles/create", is_allowed: true, is_Show_in_menu: false },
        ]
      },
      {
        module_name: "Modules",
        module_slug: "modules",
        permissions: [
          { permission_name: "List Modules", permission_slug: "getAll", route: "modules/getAll", is_allowed: true, is_Show_in_menu: true },
        ]
      },
      {
        module_name: "Permissions",
        module_slug: "permissions",
        permissions: [
          { permission_name: "List Permissions", permission_slug: "getAll", route: "permissions/getAll", is_allowed: true, is_Show_in_menu: true },
        ]
      },
    ];
  }

  return basePermissions;
};

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    // Google OAuth Provider
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),

    // GitHub OAuth Provider
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),

    // Credentials Provider (Email/Password)
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<any> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password required");
        }

        try {
          const baseURL = process.env.NEXT_PUBLIC_API_URL;
          
          const response = await fetch(`${baseURL}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || "Login failed");
          }

          const data = await response.json();

          // Check if login was successful
          if (!data.status || !data.data) {
            throw new Error(data.message || "Login failed");
          }

          // Return user object that will be passed to JWT callback
          return {
            id: data.data.user.id,
            name: data.data.user.name,
            email: data.data.user.email,
            role: data.data.user.role,
            token: data.data.token,
            refresh_token: data.data.refresh_token,
            expires_at: data.data.expires_at,
            modulesWithPermisssions: data.data.modulesWithPermisssions,
            provider: "credentials",
          };
        } catch (error: any) {
          console.error("Auth error:", error);
          throw new Error(error.message || "Authentication failed");
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, account, trigger, session }): Promise<ExtendedJWT> {
      // Initial sign in - store all data in JWT
      if (user) {
        const extendedToken = token as ExtendedJWT;
        
        // Handle OAuth providers (Google, GitHub)
        if (account?.provider === "google" || account?.provider === "github") {
          extendedToken.id = user.id || (user as any).sub;
          extendedToken.name = user.name || "";
          extendedToken.email = user.email || "";
          extendedToken.image = user.image || "";
          extendedToken.provider = account.provider;
          
          // Assign viewer role for SSO users (no permissions by default)
          extendedToken.role = {
            id: "viewer",
            title: "Viewer",
            slug: "viewer",
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          
          // Assign NO permissions for SSO users (viewer role)
          extendedToken.permissions = getDefaultPermissions("viewer");
          extendedToken.accessToken = account.access_token || "";
          extendedToken.refreshToken = account.refresh_token || "";
          extendedToken.expiresAt = account.expires_at 
            ? new Date(account.expires_at * 1000).toISOString() 
            : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
          
          return extendedToken;
        }
        
        // Handle Credentials provider
        extendedToken.id = (user as any).id;
        extendedToken.name = (user as any).name;
        extendedToken.email = (user as any).email;
        extendedToken.role = (user as any).role;
        extendedToken.accessToken = (user as any).token;
        extendedToken.refreshToken = (user as any).refresh_token;
        extendedToken.expiresAt = (user as any).expires_at;
        extendedToken.permissions = (user as any).modulesWithPermisssions;
        extendedToken.provider = (user as any).provider || "credentials";
        return extendedToken;
      }

      const extendedToken = token as ExtendedJWT;

      // Handle session updates (for future use if needed)
      if (trigger === "update" && session) {
        return { ...extendedToken, ...session };
      }

      // Check if token is about to expire and refresh it
      if (extendedToken.expiresAt && extendedToken.refreshToken) {
        const expiresAt = new Date(extendedToken.expiresAt);
        const now = new Date();
        const timeUntilExpiry = expiresAt.getTime() - now.getTime();
        const fiveMinutes = 5 * 60 * 1000;

        // Refresh if token expires in less than 5 minutes
        if (timeUntilExpiry < fiveMinutes) {
          try {
            console.log("[NextAuth] Refreshing token...");
            const baseURL = process.env.NEXT_PUBLIC_API_URL;
            
            const response = await fetch(`${baseURL}/auth/refresh`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                refresh_token: extendedToken.refreshToken,
              }),
            });

            if (response.ok) {
              const data = await response.json();
              if (data?.status && data?.data?.token) {
                console.log("[NextAuth] Token refreshed successfully");
                extendedToken.accessToken = data.data.token;
                extendedToken.expiresAt = data.data.expires_at;
                if (data.data.refresh_token) {
                  extendedToken.refreshToken = data.data.refresh_token;
                }
              }
            }
          } catch (error) {
            console.error("[NextAuth] Token refresh failed:", error);
            // Continue with existing token
          }
        }
      }

      return extendedToken;
    },

    async session({ session, token }) {
      // Pass JWT data to session for client-side access
      const extendedToken = token as ExtendedJWT;
      
      if (extendedToken && session.user) {
        session.user.id = extendedToken.id || "";
        session.user.name = extendedToken.name || "";
        session.user.email = extendedToken.email || "";
        (session.user as any).role = extendedToken.role || {} as Role;
        (session as any).permissions = extendedToken.permissions || [];
        (session as any).accessToken = extendedToken.accessToken || "";
        (session as any).refreshToken = extendedToken.refreshToken || "";
        (session as any).expiresAt = extendedToken.expiresAt || "";
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },

  secret: process.env.NEXTAUTH_SECRET,
});
