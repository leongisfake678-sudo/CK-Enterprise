import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://esodntuzsftkjxidwjpp.supabase.co'
const supabaseKey = 'sb_publishable_sJIaNz6WyKDIYeAByZHf5A_76XDuMSq'

export const supabase = createClient(supabaseUrl, supabaseKey)