import React, { createContext, useContext, useEffect, useState } from 'react';
import { localStorage } from '../lib/localStorage';

const LocalAuthContext = createContext({});

export const useLocalAuth = () => {
  const context = useContext(LocalAuthContext);
  if (!context) {
    throw new Error('useLocalAuth must be used within a LocalAuthProvider');
  }
  return context;
};

export const LocalAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing user on app load
    const existingUser = localStorage.getCurrentUser();
    if (existingUser) {
      setUser(existingUser);
    }
    setLoading(false);
  }, []);

  const signUp = async (email, password) => {
    try {
      // Check if user already exists
      const existingUser = localStorage.getCurrentUser();
      if (existingUser && existingUser.email === email) {
        return { error: { message: 'User already exists' } };
      }

      // Create new user
      const newUser = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        created_at: new Date().toISOString()
      };

      localStorage.setCurrentUser(newUser);
      setUser(newUser);
      return { data: { user: newUser }, error: null };
    } catch (error) {
      return { error: { message: 'Failed to create account' } };
    }
  };

  const signIn = async (email, password) => {
    try {
      // For demo purposes, accept any email/password combination
      // In a real app, you'd validate credentials
      const existingUser = localStorage.getCurrentUser();
      
      if (existingUser && existingUser.email === email) {
        setUser(existingUser);
        return { data: { user: existingUser }, error: null };
      } else {
        // Create user if doesn't exist (for demo)
        const newUser = {
          id: Math.random().toString(36).substr(2, 9),
          email,
          created_at: new Date().toISOString()
        };
        localStorage.setCurrentUser(newUser);
        setUser(newUser);
        return { data: { user: newUser }, error: null };
      }
    } catch (error) {
      return { error: { message: 'Invalid credentials' } };
    }
  };

  const signInWithGoogle = async () => {
    try {
      // Mock Google sign-in for demo
      const mockUser = {
        id: Math.random().toString(36).substr(2, 9),
        email: 'demo@example.com',
        created_at: new Date().toISOString()
      };
      
      localStorage.setCurrentUser(mockUser);
      setUser(mockUser);
      return { data: { user: mockUser }, error: null };
    } catch (error) {
      return { error: { message: 'Google sign-in failed' } };
    }
  };

  const signOut = async () => {
    try {
      localStorage.clearCurrentUser();
      setUser(null);
      return { error: null };
    } catch (error) {
      return { error: { message: 'Sign out failed' } };
    }
  };

  const resetPassword = async (email) => {
    // Mock password reset for demo
    return { data: { message: 'Password reset email sent' }, error: null };
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
  };

  return (
    <LocalAuthContext.Provider value={value}>
      {children}
    </LocalAuthContext.Provider>
  );
}; 