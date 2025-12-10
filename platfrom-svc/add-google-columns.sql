-- ============================================
-- Google SSO Database Migration
-- Run this ONCE on your PostgreSQL database
-- ============================================

-- 1. Make password column nullable (REQUIRED for Google SSO)
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;

-- 2. Add Google SSO columns if they don't exist
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS google_id VARCHAR NULL,
  ADD COLUMN IF NOT EXISTS avatar VARCHAR NULL,
  ADD COLUMN IF NOT EXISTS provider VARCHAR DEFAULT 'credentials';

-- 3. Create index for faster Google ID lookups
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);

-- 4. Ensure 'viewer' role exists (default role for Google SSO users)
INSERT INTO roles (id, title, slug, is_active, created_at, updated_at)
SELECT 
  gen_random_uuid(), 
  'Viewer', 
  'viewer', 
  true, 
  NOW(), 
  NOW()
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE slug = 'viewer');

-- 5. Verify the changes
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'users' AND table_schema = 'public'
ORDER BY ordinal_position;

-- 6. Verify viewer role exists
SELECT id, title, slug, is_active FROM roles WHERE slug = 'viewer';
