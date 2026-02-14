import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vaqekzmmxftyedvpxlhw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_s93rB3Aa08pd3KexE2joFA_hTDuCNJo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
