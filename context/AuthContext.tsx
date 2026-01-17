import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { CONFIG, Tier } from '../config';

// Extended User type to include our app-specific fields
interface User {
    id: string;
    email: string;
    tier: Tier;
    scansUsedToday: number;
}

interface AuthContextType {
    user: User | null;
    session: Session | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    signOut: () => Promise<void>;
    upgradeToPro: () => Promise<void>;
    incrementScanCount: () => boolean;
    isAuthModalOpen: boolean;
    openAuthModal: () => void;
    closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session?.user) {
                mapSupabaseUserToAppUser(session.user);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        // 2. Listen for changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            if (session?.user) {
                mapSupabaseUserToAppUser(session.user);
            } else {
                setUser(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const mapSupabaseUserToAppUser = (sbUser: SupabaseUser) => {
        setUser({
            id: sbUser.id,
            email: sbUser.email || '',
            tier: (sbUser.user_metadata?.tier as Tier) || CONFIG.TIERS.FREE,
            scansUsedToday: 0 // In a real app, fetch this from DB
        });
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        setUser(null);
    };

    const upgradeToPro = async () => {
        if (!user) return;

        // In reality, this would trigger a Stripe Checkout.
        // For now, we update user_metadata to simulate upgrade.
        const { data, error } = await supabase.auth.updateUser({
            data: { tier: CONFIG.TIERS.PRO }
        });

        if (!error && data.user) {
            mapSupabaseUserToAppUser(data.user);
        }
    };

    const incrementScanCount = (): boolean => {
        if (!user) return false;
        // Mock scan counting for now (local state only)
        if (user.tier === CONFIG.TIERS.FREE && user.scansUsedToday >= CONFIG.LIMITS.FREE_SCANS_PER_DAY) {
            return false;
        }
        setUser(prev => prev ? ({ ...prev, scansUsedToday: prev.scansUsedToday + 1 }) : null);
        return true;
    };

    return (
        <AuthContext.Provider value={{
            user,
            session,
            isAuthenticated: !!user,
            isAdmin: false, // Implement role check later
            signOut,
            upgradeToPro,
            incrementScanCount,
            isAuthModalOpen,
            openAuthModal: () => setIsAuthModalOpen(true),
            closeAuthModal: () => setIsAuthModalOpen(false)
        }}>
            {!loading && children}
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
