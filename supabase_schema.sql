/**
 * 🗄️ SCHEMA SQL - SUPABASE PostgreSQL
 * ======================================
 * 
 * Copiar y ejecutar en SQL Editor de Supabase
 * Path: Supabase Dashboard > SQL Editor > New Query
 */

-- ═══════════════════════════════════════════════════════════════════════════
-- 📱 TABLA: voice_calls
-- ═══════════════════════════════════════════════════════════════════════════
-- Sesiones de llamadas de voz

CREATE TABLE IF NOT EXISTS voice_calls (
  id BIGSERIAL PRIMARY KEY,
  session_id UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  user_id_1 UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id_2 UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'ended', 'failed', 'missed')),
  twilio_session_id TEXT,
  room_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_voice_calls_user_1 ON voice_calls(user_id_1);
CREATE INDEX idx_voice_calls_user_2 ON voice_calls(user_id_2);
CREATE INDEX idx_voice_calls_status ON voice_calls(status);
CREATE INDEX idx_voice_calls_created ON voice_calls(created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🎫 TABLA: user_voice_tokens
-- ═══════════════════════════════════════════════════════════════════════════
-- Tokens de voz por usuario (1 token = 1 llamada)

CREATE TABLE IF NOT EXISTS user_voice_tokens (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  balance INTEGER DEFAULT 5,
  premium_unlimited BOOLEAN DEFAULT false,
  total_consumed INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_voice_tokens_user ON user_voice_tokens(user_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- 💳 TABLA: premium_subscriptions
-- ═══════════════════════════════════════════════════════════════════════════
-- Suscripciones premium

CREATE TABLE IF NOT EXISTS premium_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('starter', 'pro', 'elite', 'lifetime')),
  transaction_id TEXT UNIQUE,
  coins_amount INTEGER DEFAULT 0,
  tickets_amount INTEGER DEFAULT 0,
  price_ars DECIMAL(10, 2) NOT NULL,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  payment_method TEXT,
  mercado_pago_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_premium_subs_user ON premium_subscriptions(user_id);
CREATE INDEX idx_premium_subs_status ON premium_subscriptions(status);
CREATE INDEX idx_premium_subs_expires ON premium_subscriptions(expires_at);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🎁 TABLA: referrals
-- ═══════════════════════════════════════════════════════════════════════════
-- Sistema de referidos

CREATE TABLE IF NOT EXISTS referrals (
  id BIGSERIAL PRIMARY KEY,
  referrer_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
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
CREATE INDEX idx_referrals_code ON referrals(referral_code);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🔗 TABLA: referral_codes
-- ═══════════════════════════════════════════════════════════════════════════
-- Códigos de referido únicos por usuario

CREATE TABLE IF NOT EXISTS referral_codes (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  code TEXT NOT NULL UNIQUE DEFAULT ('TANG-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 4) || '-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 4)),
  users_referred INTEGER DEFAULT 0,
  coins_earned INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_referral_codes_user ON referral_codes(user_id);
CREATE INDEX idx_referral_codes_code ON referral_codes(code);

-- ═══════════════════════════════════════════════════════════════════════════
-- 💰 TABLA: mercado_pago_webhooks
-- ═══════════════════════════════════════════════════════════════════════════
-- Registro de webhooks y pagos

CREATE TABLE IF NOT EXISTS mercado_pago_webhooks (
  id BIGSERIAL PRIMARY KEY,
  mp_event_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  transaction_id TEXT,
  payment_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'pending_cancel', 'cancelled')),
  amount DECIMAL(10, 2),
  currency TEXT DEFAULT 'ARS',
  plan_type TEXT,
  processed BOOLEAN DEFAULT false,
  raw_data JSONB,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_mp_webhooks_event ON mercado_pago_webhooks(mp_event_id);
CREATE INDEX idx_mp_webhooks_user ON mercado_pago_webhooks(user_id);
CREATE INDEX idx_mp_webhooks_transaction ON mercado_pago_webhooks(transaction_id);
CREATE INDEX idx_mp_webhooks_status ON mercado_pago_webhooks(status);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🚨 TABLA: moderation_logs
-- ═══════════════════════════════════════════════════════════════════════════
-- Historial de moderación

CREATE TABLE IF NOT EXISTS moderation_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message_id TEXT,
  flagged_text TEXT,
  flagged_words TEXT[] DEFAULT '{}',
  severity TEXT DEFAULT 'low' CHECK (severity IN ('safe', 'low', 'medium', 'high', 'critical')),
  action TEXT DEFAULT 'flagged' CHECK (action IN ('approved', 'flagged', 'deleted', 'warned')),
  strike_count INTEGER DEFAULT 1,
  is_banned BOOLEAN DEFAULT false,
  ban_expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_moderation_user ON moderation_logs(user_id);
CREATE INDEX idx_moderation_severity ON moderation_logs(severity);
CREATE INDEX idx_moderation_action ON moderation_logs(action);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🔒 TABLA: user_security_logs
-- ═══════════════════════════════════════════════════════════════════════════
-- Audit trail de seguridad

CREATE TABLE IF NOT EXISTS user_security_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  status TEXT DEFAULT 'success' CHECK (status IN ('success', 'failed', 'suspicious')),
  ip_address INET,
  user_agent TEXT,
  device_id TEXT,
  location TEXT,
  risk_score INTEGER DEFAULT 0,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_security_user ON user_security_logs(user_id);
CREATE INDEX idx_security_status ON user_security_logs(status);
CREATE INDEX idx_security_created ON user_security_logs(created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🚫 TABLA: blocked_users
-- ═══════════════════════════════════════════════════════════════════════════
-- Usuarios bloqueados/baneados

CREATE TABLE IF NOT EXISTS blocked_users (
  id BIGSERIAL PRIMARY KEY,
  blocked_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  block_type TEXT DEFAULT 'temporary' CHECK (block_type IN ('temporary', 'permanent')),
  blocked_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at TIMESTAMP WITH TIME ZONE,
  blocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  unblocked_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_blocked_users_blocked ON blocked_users(blocked_user_id);
CREATE INDEX idx_blocked_users_active ON blocked_users(is_active);
CREATE INDEX idx_blocked_users_expires ON blocked_users(expires_at);

-- ═══════════════════════════════════════════════════════════════════════════
-- � TABLA: notifications_logs
-- ═══════════════════════════════════════════════════════════════════════════
-- Tracking de notificaciones push enviadas y clicks

CREATE TABLE IF NOT EXISTS notifications_logs (
  id BIGSERIAL PRIMARY KEY,
  notification_id UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  campaign_name TEXT,
  campaign_type TEXT DEFAULT 'promotional' CHECK (campaign_type IN ('promotional', 'transactional', 'reminder', 'offer')),
  offer_discount_percent INTEGER DEFAULT 0,
  offer_plan_name TEXT,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  delivered_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  is_clicked BOOLEAN DEFAULT false,
  redirect_path TEXT,
  was_opened_app BOOLEAN DEFAULT false,
  user_agent TEXT,
  device_type TEXT,
  timezone TEXT,
  scheduled_for TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'sent' CHECK (status IN ('pending', 'sent', 'delivered', 'clicked', 'failed', 'expired')),
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications_logs(user_id);
CREATE INDEX idx_notifications_status ON notifications_logs(status);
CREATE INDEX idx_notifications_clicked ON notifications_logs(is_clicked);
CREATE INDEX idx_notifications_sent_at ON notifications_logs(sent_at DESC);
CREATE INDEX idx_notifications_campaign ON notifications_logs(campaign_name);
CREATE INDEX idx_notifications_scheduled ON notifications_logs(scheduled_for);

-- ═══════════════════════════════════════════════════════════════════════════
-- �👤 EXTENSION: public.users (ampliar profile existente)
-- ═══════════════════════════════════════════════════════════════════════════
-- Si no existe tabla pública users, crearla

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT,
  phone_number TEXT,
  photo_url TEXT,
  bio TEXT,
  coins_balance INTEGER DEFAULT 0,
  tickets_balance INTEGER DEFAULT 0,
  is_premium BOOLEAN DEFAULT false,
  premium_expires_at TIMESTAMP WITH TIME ZONE,
  is_verified BOOLEAN DEFAULT false,
  total_calls INTEGER DEFAULT 0,
  total_call_duration_seconds INTEGER DEFAULT 0,
  failed_login_attempts INTEGER DEFAULT 0,
  last_login_at TIMESTAMP WITH TIME ZONE,
  last_login_ip INET,
  last_known_ips INET[] DEFAULT '{}',
  referral_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_referral_code ON public.users(referral_code);
CREATE INDEX idx_users_is_premium ON public.users(is_premium);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🔐 ROW LEVEL SECURITY (RLS)
-- ═══════════════════════════════════════════════════════════════════════════

-- Habilitar RLS
ALTER TABLE voice_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_voice_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE premium_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_security_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;

-- RLS: notifications_logs
ALTER TABLE notifications_logs ENABLE ROW LEVEL SECURITY;

-- Usuarios ven solo sus propias notificaciones
CREATE POLICY "notifications_logs_user_select" ON notifications_logs
  FOR SELECT USING (auth.uid() = user_id);

-- Solo admin/backend puede insertar
CREATE POLICY "notifications_logs_admin_insert" ON notifications_logs
  FOR INSERT WITH CHECK (false);
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Voice Calls: Usuarios pueden ver sus propias llamadas
CREATE POLICY "Users can view their own calls" ON voice_calls
  FOR SELECT USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

CREATE POLICY "Users can insert calls" ON voice_calls
  FOR INSERT WITH CHECK (auth.uid() = user_id_1);

-- User Voice Tokens: Solo para su propio usuario
CREATE POLICY "Users can view own tokens" ON user_voice_tokens
  FOR SELECT USING (auth.uid() = user_id);

-- Premium Subscriptions: Solo para su propio usuario + admin
CREATE POLICY "Users can view own premium" ON premium_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own premium" ON premium_subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Referrals: Usuarios pueden ver sus referidos
CREATE POLICY "Users can view referrals" ON referrals
  FOR SELECT USING (auth.uid() = referrer_user_id OR auth.uid() = referred_user_id);

-- Moderation Logs: Solo lectura para admins + usuario (si quiere ver su historial)
CREATE POLICY "Admins can view moderation" ON moderation_logs
  FOR SELECT USING (auth.jwt() ->> 'role' = 'admin' OR auth.uid() = user_id);

-- User Security Logs: Solo para admin
CREATE POLICY "Admins can view security logs" ON user_security_logs
  FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- Public Users: Todos pueden ver perfiles públicos
CREATE POLICY "Users can view public profiles" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- ═══════════════════════════════════════════════════════════════════════════
-- 🔧 FUNCIONES ÚTILES
-- ═══════════════════════════════════════════════════════════════════════════

-- Función para incrementar voice tokens
CREATE OR REPLACE FUNCTION increment_voice_tokens(p_user_id UUID, p_amount INTEGER)
RETURNS INTEGER AS $$
BEGIN
  UPDATE user_voice_tokens 
  SET balance = balance + p_amount, updated_at = NOW()
  WHERE user_id = p_user_id;
  
  RETURN (SELECT balance FROM user_voice_tokens WHERE user_id = p_user_id);
END;
$$ LANGUAGE plpgsql;

-- Función para decrementar voice tokens
CREATE OR REPLACE FUNCTION decrement_voice_tokens(p_user_id UUID, p_amount INTEGER)
RETURNS TABLE(new_balance INTEGER, success BOOLEAN) AS $$
BEGIN
  RETURN QUERY
  WITH updated AS (
    UPDATE user_voice_tokens 
    SET balance = GREATEST(0, balance - p_amount), updated_at = NOW()
    WHERE user_id = p_user_id AND balance >= p_amount
    RETURNING balance, true AS success
  )
  SELECT updated.balance, updated.success FROM updated
  UNION ALL
  SELECT balance, false FROM user_voice_tokens WHERE user_id = p_user_id AND NOT EXISTS (SELECT 1 FROM updated);
END;
$$ LANGUAGE plpgsql;

-- Función para registrar llamada completada
CREATE OR REPLACE FUNCTION log_completed_call(
  p_session_id UUID,
  p_end_status TEXT
)
RETURNS VOID AS $$
BEGIN
  UPDATE voice_calls
  SET 
    status = p_end_status,
    ended_at = NOW(),
    duration_seconds = EXTRACT(EPOCH FROM (NOW() - started_at))::INTEGER,
    updated_at = NOW()
  WHERE session_id = p_session_id;
END;
$$ LANGUAGE plpgsql;

-- Función para incrementar coins
CREATE OR REPLACE FUNCTION add_coins_to_user(p_user_id UUID, p_coins INTEGER, p_reason TEXT)
RETURNS INTEGER AS $$
BEGIN
  UPDATE public.users
  SET coins_balance = coins_balance + p_coins, updated_at = NOW()
  WHERE id = p_user_id;
  
  RETURN (SELECT coins_balance FROM public.users WHERE id = p_user_id);
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════════════════
-- 📊 VISTAS ÚTILES
-- ═══════════════════════════════════════════════════════════════════════════

-- Vista: Estadísticas de usuario
CREATE OR REPLACE VIEW user_statistics AS
SELECT 
  u.id,
  u.display_name,
  u.total_calls,
  u.total_call_duration_seconds / 60 AS total_call_duration_minutes,
  u.coins_balance,
  u.tickets_balance,
  (SELECT COUNT(*) FROM referrals WHERE referrer_user_id = u.id AND status = 'completed') AS referrals_completed,
  (SELECT COUNT(*) FROM premium_subscriptions WHERE user_id = u.id AND status = 'active') AS active_premiums,
  u.created_at
FROM public.users u;

-- Vista: Top referrers (Leaderboard)
CREATE OR REPLACE VIEW top_referrers AS
SELECT 
  u.id,
  u.display_name,
  u.photo_url,
  COUNT(r.id) FILTER (WHERE r.status = 'completed') AS referrals_count,
  SUM(r.coins_rewarded) FILTER (WHERE r.status = 'completed') AS total_coins_earned,
  ROW_NUMBER() OVER (ORDER BY COUNT(r.id) FILTER (WHERE r.status = 'completed') DESC) AS rank
FROM public.users u
LEFT JOIN referral_codes rc ON u.id = rc.user_id
LEFT JOIN referrals r ON rc.code = r.referral_code
GROUP BY u.id, u.display_name, u.photo_url
ORDER BY rank;
