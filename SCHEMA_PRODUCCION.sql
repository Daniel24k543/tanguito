/**
 * 🗄️ TANGUITO - SCHEMA SQL COMPLETO PARA PRODUCCIÓN
 * ════════════════════════════════════════════════════════════
 * 
 * Estructura correcta:
 * 1. auth.users (Supabase Auth - ya existe)
 * 2. profiles (PK: user_id referencia a auth.users)
 * 3. Todas las otras tablas referencian a profiles
 * 
 * IMPORTANTE: Ejecutar en orden de arriba a abajo
 * Copiar TODO el contenido a Supabase SQL Editor
 */

-- ═══════════════════════════════════════════════════════════════════════════
-- 1️⃣ TABLA: profiles (PRIMERO - Base de todo)
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT UNIQUE,
  phone_number TEXT,
  photo_url TEXT,
  bio TEXT,
  age INTEGER,
  gender TEXT CHECK (gender IN ('M', 'F', 'Other', NULL)),
  location TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Coins & Premium
  coins_balance INTEGER DEFAULT 0,
  tickets_balance INTEGER DEFAULT 5,
  is_premium BOOLEAN DEFAULT false,
  premium_expires_at TIMESTAMP WITH TIME ZONE,
  is_verified BOOLEAN DEFAULT false,
  
  -- Stats
  total_calls INTEGER DEFAULT 0,
  total_call_duration_seconds INTEGER DEFAULT 0,
  total_likes_given INTEGER DEFAULT 0,
  total_likes_received INTEGER DEFAULT 0,
  total_matches INTEGER DEFAULT 0,
  
  -- Security
  is_banned BOOLEAN DEFAULT false,
  ban_expires_at TIMESTAMP WITH TIME ZONE,
  failed_login_attempts INTEGER DEFAULT 0,
  last_login_at TIMESTAMP WITH TIME ZONE,
  last_login_ip TEXT,
  last_known_ips TEXT[],
  
  -- Referral
  referral_code TEXT UNIQUE,
  referred_by_code TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_display_name ON profiles(display_name);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);
CREATE INDEX idx_profiles_is_premium ON profiles(is_premium);
CREATE INDEX idx_profiles_referral_code ON profiles(referral_code);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_public_read" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "profiles_user_update" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- ═══════════════════════════════════════════════════════════════════════════
-- 2️⃣ TABLA: user_streaks
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS user_streaks (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  last_call_at TIMESTAMP WITH TIME ZONE,
  daily_login_count INTEGER DEFAULT 0,
  weekly_likes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_streaks_user ON user_streaks(user_id);
CREATE INDEX idx_user_streaks_streak ON user_streaks(current_streak DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- 3️⃣ TABLA: content_reports
-- ═══════════════════════════════════════════════════════════════════════════
-- Reportes de contenido inapropiado

CREATE TABLE IF NOT EXISTS content_reports (
  id BIGSERIAL PRIMARY KEY,
  reporter_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('inappropriate', 'fake', 'harassment', 'spam', 'other')),
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  resolution TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_content_reports_reporter ON content_reports(reporter_user_id);
CREATE INDEX idx_content_reports_reported ON content_reports(reported_user_id);
CREATE INDEX idx_content_reports_status ON content_reports(status);
CREATE INDEX idx_content_reports_type ON content_reports(report_type);

-- ═══════════════════════════════════════════════════════════════════════════
-- 4️⃣ TABLA: referrals
-- ═══════════════════════════════════════════════════════════════════════════
-- Sistema de referidos

CREATE TABLE IF NOT EXISTS referrals (
  id BIGSERIAL PRIMARY KEY,
  referrer_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referral_code TEXT NOT NULL,
  coins_rewarded INTEGER DEFAULT 250,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'expired', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days'),
  completed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_referrals_referrer ON referrals(referrer_user_id);
CREATE INDEX idx_referrals_referred ON referrals(referred_user_id);
CREATE INDEX idx_referrals_status ON referrals(status);

-- ═══════════════════════════════════════════════════════════════════════════
-- 5️⃣ TABLA: likes
-- ═══════════════════════════════════════════════════════════════════════════
-- Sistema de likes

CREATE TABLE IF NOT EXISTS likes (
  id BIGSERIAL PRIMARY KEY,
  liker_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  liked_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(liker_user_id, liked_user_id)
);

CREATE INDEX idx_likes_liker ON likes(liker_user_id);
CREATE INDEX idx_likes_liked ON likes(liked_user_id);
CREATE INDEX idx_likes_created ON likes(created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- 6️⃣ TABLA: matches
-- ═══════════════════════════════════════════════════════════════════════════
-- Matches (ambos se dieron like)

CREATE TABLE IF NOT EXISTS matches (
  id BIGSERIAL PRIMARY KEY,
  user_id_1 UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_id_2 UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  matched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_message_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(LEAST(user_id_1, user_id_2), GREATEST(user_id_1, user_id_2))
);

CREATE INDEX idx_matches_user_1 ON matches(user_id_1);
CREATE INDEX idx_matches_user_2 ON matches(user_id_2);
CREATE INDEX idx_matches_active ON matches(is_active);

-- ═══════════════════════════════════════════════════════════════════════════
-- 7️⃣ TABLA: premium_subscriptions
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS premium_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('tanguito-oro', 'pro', 'elite', 'lifetime')),
  transaction_id TEXT UNIQUE,
  mercado_pago_id TEXT UNIQUE,
  coins_amount INTEGER DEFAULT 500,
  price_soles DECIMAL(10, 2) NOT NULL,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  webhook_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_premium_user ON premium_subscriptions(user_id);
CREATE INDEX idx_premium_status ON premium_subscriptions(status);
CREATE INDEX idx_premium_mercado_pago ON premium_subscriptions(mercado_pago_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- 8️⃣ TABLA: notifications_logs
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS notifications_logs (
  id BIGSERIAL PRIMARY KEY,
  notification_id UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  campaign_name TEXT,
  campaign_type TEXT DEFAULT 'promotional',
  offer_discount_percent INTEGER DEFAULT 0,
  offer_plan_name TEXT,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  delivered_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  is_clicked BOOLEAN DEFAULT false,
  redirect_path TEXT,
  status TEXT DEFAULT 'sent',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications_logs(user_id);
CREATE INDEX idx_notifications_campaign ON notifications_logs(campaign_name);
CREATE INDEX idx_notifications_clicked ON notifications_logs(is_clicked);

-- ═══════════════════════════════════════════════════════════════════════════
-- FUNCIONES PL/PGSQL
-- ═══════════════════════════════════════════════════════════════════════════

-- Función para agregar coins
CREATE OR REPLACE FUNCTION add_coins_to_user(p_user_id UUID, p_coins INTEGER, p_reason TEXT)
RETURNS INTEGER AS $$
BEGIN
  UPDATE profiles
  SET coins_balance = coins_balance + p_coins, updated_at = NOW()
  WHERE id = p_user_id;
  
  RETURN (SELECT coins_balance FROM profiles WHERE id = p_user_id);
END;
$$ LANGUAGE plpgsql;

-- Función para consumir coins
CREATE OR REPLACE FUNCTION subtract_coins_from_user(p_user_id UUID, p_coins INTEGER)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE profiles
  SET coins_balance = GREATEST(0, coins_balance - p_coins), updated_at = NOW()
  WHERE id = p_user_id AND coins_balance >= p_coins;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Función para registrar like y verificar match
CREATE OR REPLACE FUNCTION create_like_and_check_match(p_liker_id UUID, p_liked_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  is_match BOOLEAN := FALSE;
BEGIN
  -- Insertar like
  INSERT INTO likes (liker_user_id, liked_user_id) 
  VALUES (p_liker_id, p_liked_id)
  ON CONFLICT DO NOTHING;
  
  -- Verificar si el otro usuario también dio like (match)
  IF EXISTS (
    SELECT 1 FROM likes 
    WHERE liker_user_id = p_liked_id AND liked_user_id = p_liker_id
  ) THEN
    -- Crear match
    INSERT INTO matches (user_id_1, user_id_2)
    VALUES (LEAST(p_liker_id, p_liked_id), GREATEST(p_liker_id, p_liked_id))
    ON CONFLICT DO NOTHING;
    
    is_match := TRUE;
  END IF;
  
  RETURN is_match;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════════════════
-- VISTAS ÚTILES
-- ═══════════════════════════════════════════════════════════════════════════

-- Vista: Usuarios por zona
CREATE OR REPLACE VIEW nearby_users AS
SELECT 
  id,
  display_name,
  photo_url,
  age,
  bio,
  location,
  latitude,
  longitude,
  is_premium,
  total_likes_received,
  total_matches
FROM profiles
WHERE is_banned = false
AND is_verified = true
ORDER BY created_at DESC;

-- Vista: Top referrers (Leaderboard)
CREATE OR REPLACE VIEW top_referrers AS
SELECT 
  p.id,
  p.display_name,
  p.photo_url,
  COUNT(r.id) FILTER (WHERE r.status = 'completed') AS referrals_count,
  SUM(r.coins_rewarded) FILTER (WHERE r.status = 'completed') AS total_coins_earned
FROM profiles p
LEFT JOIN referrals r ON p.id = r.referrer_user_id
GROUP BY p.id
ORDER BY total_coins_earned DESC NULLS LAST;
