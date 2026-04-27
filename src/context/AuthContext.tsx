import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, currentUser as mockCurrentUser } from '../lib/mock-data';
import { subscribeToPushNotifications } from '../lib/pushNotifications';

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<{ requires3FA?: boolean; email?: string; message?: string }>;
  register: (email: string, password: string, name?: string, avatar?: string) => Promise<{ success: boolean; message: string }>;
  verify3FA: (email: string, code: string) => Promise<void>;
  resend3FA: (email: string) => Promise<{ success?: boolean; message?: string }>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<any>;
  deactivateAccount: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  updateStatus: (status: User['status']) => Promise<void>;
  syncUser: (user: User) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('fastchat_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      subscribeToPushNotifications(parsedUser.id);
    }
  }, []);

  const fetchWithTimeout = async (url: string, options: any = {}, timeout = 10000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(id);
      return response;
    } catch (error: any) {
      clearTimeout(id);
      if (error.name === 'AbortError') {
        throw new Error("La requête a expiré. Veuillez réessayer.");
      }
      throw error;
    }
  };

  const login = async (email: string, password?: string) => {
    const response = await fetchWithTimeout('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    if (data.requires3FA) {
      return { requires3FA: true, email: data.email, message: data.message };
    }

    if (data.error) {
      throw new Error(data.error);
    }

    setUser(data);
    localStorage.setItem('fastchat_user', JSON.stringify(data));
    subscribeToPushNotifications(data.id);
    return {};
  };

  const register = async (email: string, password: string, name?: string, avatar?: string) => {
    const response = await fetchWithTimeout('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name, avatar }),
    });
    
    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  };

  const verify3FA = async (email: string, code: string) => {
    const response = await fetchWithTimeout('/api/verify-3fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    setUser(data);
    localStorage.setItem('fastchat_user', JSON.stringify(data));
    subscribeToPushNotifications(data.id);
  };

  const resend3FA = async (email: string) => {
    const response = await fetchWithTimeout('/api/resend-3fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fastchat_user');
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    try {
      const response = await fetchWithTimeout('/api/user/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, updates }),
      });

      const updatedUser = await response.json();
      if (updatedUser.error) {
        throw new Error(updatedUser.error);
      }

      setUser(updatedUser);
      localStorage.setItem('fastchat_user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Failed to update user:", error);
      // Fallback to local update if server fails (optional)
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('fastchat_user', JSON.stringify(updatedUser));
      throw error;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user) return;
    const response = await fetchWithTimeout('/api/user/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, currentPassword, newPassword }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  };

  const deactivateAccount = async () => {
    if (!user) return;
    const response = await fetchWithTimeout('/api/user/deactivate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email }),
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    logout();
  };

  const deleteAccount = async () => {
    if (!user) return;
    // Mock delete for now
    logout();
  };

  const updateStatus = async (status: User['status']) => {
    if (!user) return;
    const socket = (window as any).socket;
    if (socket) {
      socket.emit('update_status', { userId: user.id, status });
    }
    const updatedUser = { ...user, status };
    setUser(updatedUser);
    localStorage.setItem('fastchat_user', JSON.stringify(updatedUser));
  };

  const syncUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('fastchat_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      verify3FA, 
      resend3FA, 
      logout, 
      updateUser, 
      changePassword, 
      deactivateAccount,
      deleteAccount,
      updateStatus, 
      syncUser, 
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
