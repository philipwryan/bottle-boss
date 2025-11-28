// src/lib/supabase.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

// PASTE YOUR REAL KEYS HERE (Inside the quotes)
const supabaseUrl = "https://geudjzjkepgucgzhofwt.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdldWRqemprZXBndWNnemhvZnd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4NDAzNjIsImV4cCI6MjA3OTQxNjM2Mn0.KiTJYT-EjKE2NOHw53B3E9iaGNmF7ovsFiArb2ExmTQ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});