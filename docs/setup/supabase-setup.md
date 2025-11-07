# Supabase Setup Guide for Veritas

## Quick Start

1. **Create a Supabase Account**
   - Go to https://supabase.com
   - Sign up for a free account
   - Create a new project

2. **Get Your Credentials**
   - Go to Project Settings → API
   - Copy your Project URL and anon/public key

3. **Add Environment Variables**
   - Create or update `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. **Set Up Database Schema**
   - Run the SQL migrations in `supabase/migrations/` (create this folder)
   - Or use the Supabase Dashboard → SQL Editor

## Database Schema

### User Profiles Table

```sql
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  email TEXT,
  username TEXT,
  avatar_url TEXT,
  bio TEXT,
  expertise TEXT[],
  denomination TEXT,
  social_links JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read all profiles, but only update their own
CREATE POLICY "Users can view all profiles"
  ON user_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

### Research Projects Table

```sql
CREATE TABLE IF NOT EXISTS research_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  passages TEXT[],
  tags TEXT[],
  is_public BOOLEAN DEFAULT false,
  collaborators UUID[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE research_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view public projects or own projects"
  ON research_projects FOR SELECT
  USING (is_public = true OR auth.uid() = user_id OR auth.uid() = ANY(collaborators));

CREATE POLICY "Users can create own projects"
  ON research_projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON research_projects FOR UPDATE
  USING (auth.uid() = user_id OR auth.uid() = ANY(collaborators));
```

## Features Ready to Use

Once Supabase is configured, you'll have:

- ✅ User authentication (magic links, OAuth)
- ✅ User profiles
- ✅ Persistent user sessions
- ✅ Ready for community features

## Next Steps

1. **Community Features** - Posts, comments, discussions
2. **Research Projects** - Save and organize research
3. **Collaboration** - Share projects with others
4. **File Storage** - Upload documents and images

## Development Without Supabase

The app will work without Supabase configured - auth features will simply be disabled. This allows development and testing without requiring a Supabase account initially.

