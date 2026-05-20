import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const SUPABASE_URL = "https://tvkjqesflfoivmkmsaps.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2a2pxZXNmbGZvaXZta21zYXBzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyMDgwMTUsImV4cCI6MjA5NDc4NDAxNX0.BgoBfwiAxceciYLxWfgPE90h7aSJTH7qQtICxhavuvI";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Magic link redirect back into the Expo app
    redirectTo: Platform.OS === "web"
      ? undefined
      : "intelligent-bistro://login-callback",
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
