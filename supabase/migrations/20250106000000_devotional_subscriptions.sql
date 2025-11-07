-- Daily Devotional Email Subscriptions
-- Allows users to subscribe to daily devotional emails

-- User devotional preferences
CREATE TABLE IF NOT EXISTS devotional_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  preferred_time TIME DEFAULT '08:00:00', -- 8 AM default
  timezone TEXT DEFAULT 'America/New_York',
  preferred_translation TEXT DEFAULT 'ESV',
  preferred_length TEXT DEFAULT 'medium', -- short, medium, long
  preferred_style TEXT DEFAULT 'devotional', -- reflective, practical, devotional, scholarly
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Track sent devotionals (to avoid duplicates)
CREATE TABLE IF NOT EXISTS devotional_sent_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  devotional_content JSONB,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_devotional_subscriptions_enabled 
  ON devotional_subscriptions(enabled) WHERE enabled = true;

CREATE INDEX IF NOT EXISTS idx_devotional_subscriptions_time 
  ON devotional_subscriptions(preferred_time);

CREATE INDEX IF NOT EXISTS idx_devotional_sent_log_date 
  ON devotional_sent_log(date);

CREATE INDEX IF NOT EXISTS idx_devotional_sent_log_user_date 
  ON devotional_sent_log(user_id, date);

-- Enable RLS
ALTER TABLE devotional_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE devotional_sent_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can only see their own subscription
CREATE POLICY "Users can view own subscription"
  ON devotional_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own subscription
CREATE POLICY "Users can insert own subscription"
  ON devotional_subscriptions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own subscription
CREATE POLICY "Users can update own subscription"
  ON devotional_subscriptions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Service role can do everything (for cron job)
CREATE POLICY "Service role full access"
  ON devotional_subscriptions
  FOR ALL
  USING (auth.role() = 'service_role');

-- Log table: users can only see their own logs
CREATE POLICY "Users can view own sent logs"
  ON devotional_sent_log
  FOR SELECT
  USING (auth.uid() = user_id);

-- Service role can insert logs
CREATE POLICY "Service role can insert logs"
  ON devotional_sent_log
  FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

