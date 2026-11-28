const SUPABASE_URL = "https://xjakkmoltfubyvbrgjwh.supabase.co";

const SUPABASE_KEY = "sb_publishable_yZqLoRFa-41Cfar00pUfAg_FhT3cCSK";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase подключён!");