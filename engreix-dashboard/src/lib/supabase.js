import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://kqbqoghrwdcbwnuhviqv.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_kyFH1rjBkJ7vEgYvOGgTgw__tIkV7lQ'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
