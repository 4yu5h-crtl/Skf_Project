import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (tokenNo: string, password: string) => Promise<void>;
  signUp: (tokenNo: string, password: string, firstName: string, lastName: string) => Promise<void>;
  signOut: () => Promise<void>;
  getUserFullName: () => string;
  getTokenNo: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to create virtual email from token number with standard TLD
const createVirtualEmail = (tokenNo: string): string => {
  // Trim whitespace and remove any special characters, keep only alphanumeric
  const cleanToken = tokenNo.trim().replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  
  if (!cleanToken) {
    throw new Error('Invalid Token No. Please enter a valid employee ID.');
  }
  
  // Use standard TLD (.com) that Supabase recognizes
  return `${cleanToken}@company.com`;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Session error:', error);
          setUser(null);
        } else {
          setUser(session?.user ?? null);
        }
      } catch (error) {
        console.error('Failed to get session:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setUser(session?.user ?? null);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      } else if (event === 'USER_UPDATED') {
        setUser(session?.user ?? null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (tokenNo: string, password: string) => {
    try {
      const virtualEmail = createVirtualEmail(tokenNo);
      console.log('Attempting sign in with virtual email:', virtualEmail);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: virtualEmail,
        password: password,
      });

      if (error) {
        console.error('Sign in error:', error);
        throw error;
      }

      if (data.user) {
        setUser(data.user);
        console.log('Sign in successful');
      }
    } catch (error: any) {
      console.error('Sign in failed:', error);
      throw new Error(error.message || 'Failed to sign in');
    }
  };

  const signUp = async (
  tokenNo: string,
  password: string,
  firstName: string,
  lastName: string
) => {
  try {
    const virtualEmail = createVirtualEmail(tokenNo);

    const { data, error } = await supabase.auth.signUp({
      email: virtualEmail,
      password,
      options: {
        emailRedirectTo: undefined, // ⛔ no email
        data: {
          first_name: firstName,
          last_name: lastName,
          token_no: tokenNo,
          full_name: `${firstName} ${lastName}`,
        },
      },
    });

    if (error) {
      throw error;
    }

    // ✅ Auto-login user after signup
    if (data.user) {
      setUser(data.user);
    }
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign up');
  }
};


  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Sign out error:', error);
        throw error;
      }
      setUser(null);
      console.log('Sign out successful');
    } catch (error: any) {
      console.error('Sign out failed:', error);
      throw new Error(error.message || 'Failed to sign out');
    }
  };

  const getUserFullName = (): string => {
    if (!user) return '';
    
    // Try to get from user metadata
    const firstName = user.user_metadata?.first_name || '';
    const lastName = user.user_metadata?.last_name || '';
    const fullName = user.user_metadata?.full_name || '';
    
    // Return in order of preference
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (fullName) {
      return fullName;
    } else {
      return getTokenNo() || 'User';
    }
  };

  const getTokenNo = (): string => {
    if (!user) return '';
    
    // Try to get from user metadata
    const tokenNo = user.user_metadata?.token_no;
    if (tokenNo) return tokenNo;
    
    // Fallback: extract from email (remove @company.com)
    const email = user.email || '';
    return email.split('@')[0]?.toUpperCase() || '';
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        loading, 
        signIn, 
        signUp, 
        signOut, 
        getUserFullName, 
        getTokenNo 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}