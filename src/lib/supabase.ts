import { createClient } from "@supabase/supabase-js";

// Public browser credentials are safe to expose. The fallback keeps the game booting
// if a hosting environment accidentally omits its Vite build variables.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://tqqfqhmmhbdcjclbhgzn.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_dl6xvg3ogz2LL_y_LwN2vw_miswildx";

export const supabase = createClient(supabaseUrl, supabaseKey);
