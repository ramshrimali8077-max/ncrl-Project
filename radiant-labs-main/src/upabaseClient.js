import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://iizqlnfkqdjhmpcrujvy.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlpenFsbmZrcWRqaG1wY3J1anZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2NzM0NzcsImV4cCI6MjA4OTI0OTQ3N30.nY23qdbYFyPqEIx1S-f_h_d2QaTt2Krk14jvP8cy7ow"

export const supabase = createClient(supabaseUrl, supabaseKey)