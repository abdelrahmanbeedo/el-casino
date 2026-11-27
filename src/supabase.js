import { createClient } from '@supabase/supabase-js';
// These will be set via environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const auth = {
    getSession: async () => {
        const { data, error } = await supabase.auth.getSession();
        return { data, error };
    },
    onAuthStateChanged: (callback) => {
        const { data } = supabase.auth.onAuthStateChanged(callback);
        return { data: { subscription: data.unsubscribe } };
    },
    signIn: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        return { data, error };
    },
    signUp: async (email, password) => {
        const { data, error } = await supabase.auth.signUp({ email, password });
        return { data, error };
    },
    signOut: async () => {
        const { error } = await supabase.auth.signOut();
        return { error };
    },
    resetPassword: async (email) => {
        const { data, error } = await supabase.auth.resetPasswordForEmail(email);
        return { data, error };
    },
};
