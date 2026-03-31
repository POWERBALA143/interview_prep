import express from 'express';
import { supabase } from '../utils/supabase.js';

const router = express.Router();

// Middleware: Verify Supabase Session from header (Bypassed for Guest Access)
export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  // Dummy user for testing without login
  const GUEST_USER = {
    id: '00000000-0000-0000-0000-000000000000',
    email: 'guest@example.com',
    user_metadata: { full_name: 'Guest User' }
  };

  if (!token) {
    req.user = GUEST_USER;
    return next();
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    req.user = GUEST_USER;
    return next();
  }

  req.user = data.user;
  next();
};


// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

  // 1. Sign up user in Supabase Auth
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name }
    }
  });

  if (error) return res.status(400).json({ error: error.message });

  // 2. We'll also store metadata in 'profiles' table (created in SQL)
  if (data.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([{ id: data.user.id, full_name: name, email: email }]);
    
    if (profileError) console.warn("Could not create profile record (check if table exists):", profileError.message);
  }

  res.status(201).json({ 
    token: data.session?.access_token, 
    user: { id: data.user.id, name, email } 
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return res.status(401).json({ error: 'Invalid credentials' });

  res.json({ 
    token: data.session?.access_token, 
    user: { id: data.user.id, name: data.user.user_metadata?.full_name || 'User', email } 
  });
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  res.json({ user: req.user });
});

export default router;
