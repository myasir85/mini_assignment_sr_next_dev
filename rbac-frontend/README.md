# RBAC Frontend - Next.js Authorization System

A comprehensive Role-Based Access Control (RBAC) application built with Next.js 15, NextAuth v5, and Tailwind CSS. This project demonstrates SSO login, role-based UI control, and permission-based access management.

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js 15)                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   NextAuth  │  │  Middleware │  │    React Components     │  │
│  │   (SSO)     │  │  (Routes)   │  │  (Permission Gates)     │  │
│  └──────┬──────┘  └──────┬──────┘  └───────────┬─────────────┘  │
│         │                │                      │                │
│         ▼                ▼                      ▼                │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    Auth Context                              ││
│  │         (User, Role, Permissions in Session)                 ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Backend (NestJS)                             │
├─────────────────────────────────────────────────────────────────┤
│  Authentication │ Users │ Roles │ Permissions │ Modules         │
└─────────────────────────────────────────────────────────────────┘
```

## ✨ Features

### Authentication
- **SSO Login**: Google and GitHub OAuth providers
- **Credentials Login**: Email/password authentication
- **JWT Tokens**: Automatic token refresh before expiry
- **Session Management**: Secure session with role and permissions

### Authorization & UI Control
- **Protected Routes**: Middleware-based route protection with redirects
- **Permission Gates**: Component-level permission checking
- **Dynamic Navigation**: Menu items shown/hidden based on permissions
- **Role-based Content**: Different UI for different user roles
- **403 Unauthorized Page**: Proper error handling for insufficient permissions

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- PostgreSQL (for backend)

### 1. Install Dependencies

```bash
# Frontend
cd rbac-frontend
npm install

# Backend
cd ../platfrom-svc
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3000

# NextAuth Configuration
NEXTAUTH_SECRET=your-secret-key-here  # Generate with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3001

# Google OAuth (https://console.cloud.google.com/apis/credentials)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# GitHub OAuth (https://github.com/settings/developers)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

### 3. Run Development Servers

```bash
# Terminal 1: Backend (port 3000)
cd platfrom-svc
npm run start:dev

# Terminal 2: Frontend (port 3001)
cd rbac-frontend
$env:PORT=3001; npm run dev   # Windows PowerShell
# OR
PORT=3001 npm run dev          # Linux/Mac
```

### 4. Access the Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/api

## 👥 User Personas & Roles

| Persona | Role | Permissions | Access |
|---------|------|-------------|--------|
| **Admin** | Super Admin | All CRUD operations | Dashboard, Users, Roles, Permissions, Modules |
| **Editor** | Editor | Read + Update | Dashboard, Users (view/edit), Roles (view) |
| **Viewer** | Viewer | Read only | Dashboard only |

### Demo Credentials
```
Admin:  admin@example.com / admin123
Editor: editor@example.com / editor123
Viewer: viewer@example.com / viewer123
```

## 🔐 Authorization Patterns Demonstrated

### 1. Protected Routes (Middleware)
```typescript
// middleware.ts
export default auth((req) => {
  if (!isLoggedIn && !isPublic) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }
});
```

### 2. Permission Gates (Component Level)
```tsx
<PermissionGate route="users/create" fallback={null}>
  <Button>Create User</Button>
</PermissionGate>
```

### 3. Permission Boundaries (Page Level)
```tsx
<PermissionBoundary screen="/dashboard/users">
  <UsersPage />
</PermissionBoundary>
```

### 4. Dynamic Navigation
```tsx
// Sidebar links filtered by permissions
{nav_admin.map(({ href, label, icon }) => (
  <PermissionGate route={ADMIN_LINK_PERM[href]} fallback={null}>
    <NavLink href={href} label={label} />
  </PermissionGate>
))}
```

### 5. Conditional Button Rendering
```tsx
// Edit button only for users with update permission
<PermissionGate route="users/update">
  <Button variant="ghost" size="icon-sm">
    <Pencil className="h-4 w-4" />
  </Button>
</PermissionGate>
```

## 📁 Project Structure

```
rbac-frontend/
├── auth.ts                    # NextAuth config (Google, GitHub, Credentials)
├── middleware.ts              # Route protection middleware
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout with providers
│   │   ├── page.tsx           # Home (redirects)
│   │   ├── login/             # Login page with SSO buttons
│   │   ├── unauthorized/      # 403 error page
│   │   └── dashboard/
│   │       ├── layout.tsx     # Dashboard layout (sidebar + topbar)
│   │       ├── dashboard/     # Main dashboard
│   │       ├── users/         # Users management
│   │       ├── roles/         # Roles management
│   │       ├── permissions/   # Permissions management
│   │       └── modules/       # Modules management
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── sidebar.tsx        # Dynamic navigation sidebar
│   │   ├── topbar.tsx         # Top navigation bar
│   │   ├── permission-gate.tsx      # Permission wrapper
│   │   ├── permission-boundary.tsx  # Page-level permission check
│   │   └── unauthorized.tsx         # Access denied component
│   ├── contexts/
│   │   ├── AuthContext.tsx    # Auth state management
│   │   └── UnsavedChangesContext.tsx
│   ├── hooks/
│   │   ├── use-auth-session.ts    # Session hook
│   │   ├── use-permission.ts      # Permission check hook
│   │   └── use-screen-perm.ts     # Screen permission hook
│   ├── lib/
│   │   ├── api-client.ts      # Axios with interceptors
│   │   └── *.api.ts           # API functions
│   ├── rbac/
│   │   ├── permissions-map.ts     # Permission definitions
│   │   ├── link-permissions.ts    # Route-permission mapping
│   │   └── use-rbac.ts            # RBAC hook
│   └── types/
│       ├── auth.types.ts      # Auth interfaces
│       └── admin.types.ts     # Admin interfaces
```

## 🧪 Testing Authorization Scenarios

### Scenario 1: Unauthenticated Access
1. Open http://localhost:3001/dashboard/users directly
2. **Expected**: Redirect to /login

### Scenario 2: Insufficient Permissions
1. Login as Viewer (viewer@example.com)
2. Try to access /dashboard/users
3. **Expected**: See "Access Denied" or redirect to unauthorized page

### Scenario 3: Role-based Navigation
1. Login as Admin → See all menu items
2. Login as Viewer → See only Dashboard
3. **Expected**: Navigation adapts to user permissions

### Scenario 4: SSO Login
1. Click "Google" or "GitHub" button on login page
2. Complete OAuth flow
3. **Expected**: Redirect to dashboard with SSO user permissions

## 🔧 How Authorization Works

### 1. Login Flow
```
User → Login Page → NextAuth → Backend API → JWT Token → Session
```

### 2. Permission Check Flow
```
Component → useHasPermission() → AuthContext → Session.permissions → Allow/Deny
```

### 3. Route Protection Flow
```
Request → Middleware → Check Session → Allow/Redirect to Login/403
```

## 📝 Nice to Have (Implemented)

- ✅ Server-side authorization checks (middleware)
- ✅ Loading states during authentication
- ✅ Error handling for auth flows
- ✅ Multiple OAuth providers (Google, GitHub)
- ✅ JWT token refresh
- ✅ Responsive design

## 📄 License

MIT
