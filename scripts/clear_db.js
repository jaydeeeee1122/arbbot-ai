import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing environment variables.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function clearDb() {
    console.log("🧹 Clearing 'opportunities' table...");

    // Delete all rows where id is not null (effectively all rows)
    const { error, count } = await supabase
        .from('opportunities')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete everything usually requires a condition in Supabase safe mode, but RLS might block it. 
    // If RLS allows delete for anon/public, this works. If not, I rely on user.
    // Assuming policy allows Delete or I need to use Service Role key.
    // I only have Anon Key. If RLS blocks delete, this will fail.
    // But I set up RLS to be open? Or user ran schema. 
    // Let's try. If it fails, I'll tell user to clear via Dashboard.

    if (error) {
        console.error("❌ Error clearing DB:", error.message);
    } else {
        console.log(`✅ Database cleared.`);
    }
}

clearDb();
