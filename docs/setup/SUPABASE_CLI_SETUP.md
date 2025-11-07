# 🦆 Supabase CLI Setup Guide

## **Step-by-Step Instructions**

### **Step 1: Install Supabase CLI**

Choose one method:

#### **Option A: Via Homebrew (Mac/Linux - Recommended)**
```bash
brew install supabase/tap/supabase
```

#### **Option B: Via npm (If you have Node.js)**
```bash
npm install -g supabase
```

#### **Option C: Via Direct Download**
- Visit: https://github.com/supabase/cli/releases
- Download for your OS
- Add to PATH

---

### **Step 2: Verify Installation**

```bash
supabase --version
```

Should show version number (e.g., `v1.xxx.x`)

---

### **Step 3: Login to Supabase**

```bash
supabase login
```

This will:
1. Open browser for authentication
2. Ask you to authorize
3. Save credentials locally

---

### **Step 4: Link to Your Project**

You need your **project reference ID** (from your URL):
- Your URL: `https://quxkresmbyfgfzaemadj.supabase.co`
- Project Ref: `quxkresmbyfgfzaemadj`

```bash
supabase link --project-ref quxkresmbyfgfzaemadj
```

It will ask for:
- **Database password**: Get from Supabase Dashboard → Settings → Database
- **API key**: You can use your service role key or generate one

---

### **Step 5: Push Migrations**

Once linked, apply your migrations:

```bash
supabase db push
```

This will:
- ✅ Read migration files from `supabase/migrations/`
- ✅ Apply them in order
- ✅ Create all tables, functions, indexes

---

### **Step 6: Verify**

Check Supabase Dashboard:
1. Go to https://supabase.com/dashboard/project/quxkresmbyfgfzaemadj
2. Open **Table Editor**
3. You should see new tables:
   - `greek_words`
   - `hebrew_words`
   - `cosmic_text_repository`
   - etc.

---

## **Troubleshooting**

### **"Command not found" after install:**
```bash
# Refresh shell
source ~/.zshrc  # or ~/.bashrc

# Or restart terminal
```

### **"Authentication failed":**
```bash
# Try logging in again
supabase logout
supabase login
```

### **"Project not found":**
- Double-check project ref matches your URL
- Verify you're logged into the correct Supabase account

### **"Migration failed":**
- Check Supabase Dashboard → Database → Migrations
- Look for error messages
- Some errors might be about existing tables (that's okay)

---

## **Alternative: Manual Method**

If CLI doesn't work, you can apply migrations manually:
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Copy/paste migration file contents
4. Run query

Let me know if you hit any issues!

