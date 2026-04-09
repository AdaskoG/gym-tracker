import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ezfidjdvhedwlyvbzphm.supabase.co'
const supabaseKey = 'sb_publishable_yXUjIIGhOWf02NrB7WTe5Q_HMhnpjip'

export const supabase = createClient(supabaseUrl, supabaseKey)
