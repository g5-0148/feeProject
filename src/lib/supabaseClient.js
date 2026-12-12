import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-anon-key";

console.log("LOADED ENV:", supabaseUrl, supabaseAnonKey?.slice(0, 15));

export const supabase = createClient(supabaseUrl, supabaseAnonKey);