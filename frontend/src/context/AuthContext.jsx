import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Mock user for bypass login
const GUEST_USER = {
  id: '00000000-0000-0000-0000-000000000000',
  name: 'Guest User',
  email: 'guest@example.com'
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(GUEST_USER);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if there was a real user before, but default to guest
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        setUser(GUEST_USER);
      }
    } else {
      setUser(GUEST_USER);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Immediate success for any login
    setUser(GUEST_USER);
    return { user: GUEST_USER, token: 'mock-token' };
  };

  const signup = async (name, email, password) => {
    // Immediate success for any signup
    const newUser = { ...GUEST_USER, name, email };
    setUser(newUser);
    return { user: newUser, token: 'mock-token' };
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    // After logout, might want to redirect to guest again, or just let it be null
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

