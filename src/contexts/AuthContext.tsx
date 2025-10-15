import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import apiService from '../services/ApiService';

export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, email: string, pin: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
  isLocalMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLocalMode, setIsLocalMode] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Error loading user:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (username: string, email: string, pin: string) => {
    try {
      // Try to login first (for existing users)
      let response;
      let shouldRegister = false;
      
      try {
        response = await apiService.login(username, pin);
        if (response.user) {
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          setUser(response.user);
          return;
        }
      } catch (apiError: any) {
        // If API is not available, fall back to local storage
        if (apiError.message === 'API_NOT_AVAILABLE') {
          console.warn('API not available. Using local storage mode.');
          setIsLocalMode(true);
          const localUser: User = {
            id: Date.now(),
            username,
            email,
            created_at: new Date().toISOString()
          };
          localStorage.setItem('currentUser', JSON.stringify(localUser));
          setUser(localUser);
          return;
        }
        // If user not found, we'll try to register
        // If invalid PIN, throw the error
        if (apiError.message && apiError.message.includes('Invalid PIN')) {
          throw apiError;
        }
        // User not found - continue to registration
        shouldRegister = true;
      }

      // Create new user via API if login failed due to user not found
      if (shouldRegister) {
        try {
          response = await apiService.register(username, email, pin);
          if (response.user) {
            localStorage.setItem('currentUser', JSON.stringify(response.user));
            setUser(response.user);
          } else {
            throw new Error('Failed to create user account');
          }
        } catch (apiError: any) {
          // If API is not available, fall back to local storage
          if (apiError.message === 'API_NOT_AVAILABLE') {
            console.warn('API not available. Using local storage mode.');
            setIsLocalMode(true);
            const localUser: User = {
              id: Date.now(),
              username,
              email,
              created_at: new Date().toISOString()
            };
            localStorage.setItem('currentUser', JSON.stringify(localUser));
            setUser(localUser);
            return;
          }
          throw apiError;
        }
      }
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem('currentUser');
      setUser(null);
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    loading,
    isLocalMode,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
