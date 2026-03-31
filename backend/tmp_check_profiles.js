
import { supabase } from './utils/supabase.js';

async function checkUsers() {
  const { data, error } = await supabase.from('profiles').select('*');
  if (error) {
    console.error('Error fetching profiles:', error);
  } else {
    console.log('Profiles:', data);
  }
}

checkUsers();
