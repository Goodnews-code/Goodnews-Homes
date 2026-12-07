import React, { createContext, useContext, useEffect, useState } from 'react';
import { Profile, UserRole } from '../types/database';
import { SEED_PROFILES } from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: Profile | null;
  profiles: Profile[];
  authModalOpen: boolean;
  authPromptMessage: string | null;
  openAuthModal: (promptMessage?: string) => void;
  closeAuthModal: () => void;
  signInDemo: (profileId: string) => void;
  registerAccount: (payload: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
  }) => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  getProfileById: (id: string) => Profile | undefined;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_USER_KEY = 'skykey_current_user';
const STORAGE_PROFILES_KEY = 'skykey_profiles';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem(STORAGE_PROFILES_KEY);
    return saved ? JSON.parse(saved) : SEED_PROFILES;
  });

  const [user, setUser] = useState<Profile | null>(() => {
    const saved = localStorage.getItem(STORAGE_USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  }, [user]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.auth.getSession().then(async ({ data }) => {
      const authUser = data.session?.user;
      if (authUser) {
        const { data: profileData } = await supabase!
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();
        if (profileData) setUser(profileData as Profile);
      }
    });
  }, []);

  const openAuthModal = (promptMessage?: string) => {
    setAuthPromptMessage(promptMessage ?? null);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthPromptMessage(null);
  };

  const signInDemo = (profileId: string) => {
    const found = profiles.find((p) => p.id === profileId);
    if (found) {
      setUser(found);
      closeAuthModal();
      showToast(`Signed in as ${found.full_name} (${found.role})`, 'success');
    }
  };

  const registerAccount = async (payload: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
  }): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            full_name: payload.full_name,
            phone: payload.phone,
            role: payload.role,
          },
        },
      });
      if (error || !data.user) {
        showToast(error?.message ?? 'Could not create account', 'warning');
        return false;
      }
      const newProfile: Profile = {
        id: data.user.id,
        full_name: payload.full_name,
        email: payload.email,
        phone: payload.phone,
        role: payload.role,
        avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          payload.full_name
        )}&background=0ea5e9&color=fff`,
        created_at: new Date().toISOString(),
      };
      await supabase.from('profiles').insert(newProfile);
      setProfiles((prev) => [newProfile, ...prev]);
      setUser(newProfile);
      closeAuthModal();
      showToast('Account created & signed in!', 'success');
      return true;
    }

    const exists = profiles.some((p) => p.email.toLowerCase() === payload.email.toLowerCase());
    if (exists) {
      showToast('An account with this email already exists. Please sign in.', 'warning');
      return false;
    }

    const newProfile: Profile = {
      id: `${payload.role}-${Date.now()}`,
      full_name: payload.full_name,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        payload.full_name
      )}&background=0ea5e9&color=fff`,
      created_at: new Date().toISOString(),
    };
    setProfiles((prev) => [newProfile, ...prev]);
    setUser(newProfile);
    closeAuthModal();
    showToast(`Welcome, ${newProfile.full_name}! Account created.`, 'success');
    return true;
  };

  const signInWithEmail = async (email: string, password: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        showToast(error?.message ?? 'Invalid credentials', 'warning');
        return false;
      }
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      if (profileData) setUser(profileData as Profile);
      closeAuthModal();
      showToast('Signed in successfully!', 'success');
      return true;
    }

    const found = profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      showToast('No account found with that email. Try registering or using a Quick Demo Account.', 'warning');
      return false;
    }
    setUser(found);
    closeAuthModal();
    showToast(`Welcome back, ${found.full_name}!`, 'success');
    return true;
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    showToast('Signed out.', 'info');
  };

  const getProfileById = (id: string) => profiles.find((p) => p.id === id);

  return (
    <AuthContext.Provider
      value={{
        user,
        profiles,
        authModalOpen,
        authPromptMessage,
        openAuthModal,
        closeAuthModal,
        signInDemo,
        registerAccount,
        signInWithEmail,
        signOut,
        getProfileById,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
