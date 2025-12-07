import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSession } from './SessionProvider';
import { supabase } from '../utils/supabase';

// Define the shape of authenticated user data
interface AuthenticatedUserData {
    id: string;
    email: string | null;
    // Add more user profile fields as needed
    profile: {
        name: string | null;
        avatarUrl: string | null;
    } | null;
}

interface AuthenticatedUserDataContextType {
    userData: AuthenticatedUserData | null;
    isLoading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

const AuthenticatedUserDataContext = createContext<AuthenticatedUserDataContextType | undefined>(undefined);

interface AuthenticatedUserDataProviderProps {
    children: ReactNode;
}

export function AuthenticatedUserDataProvider({ children }: AuthenticatedUserDataProviderProps) {
    const { session } = useSession();
    const [userData, setUserData] = useState<AuthenticatedUserData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchUserData = async () => {
        if (!session?.user) {
            setUserData(null);
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);

            // Fetch user profile from Supabase
            const { data: profile, error: profileError } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (profileError && profileError.code !== 'PGRST116') {
                throw profileError;
            }

            setUserData({
                id: session.user.id,
                email: session.user.email ?? null,
                profile: profile ? {
                    name: profile.name ?? null,
                    avatarUrl: profile.avatar_url ?? null,
                } : null,
            });
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch user data'));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUserData();
    }, [session?.user?.id]);

    const value: AuthenticatedUserDataContextType = {
        userData,
        isLoading,
        error,
        refetch: fetchUserData,
    };

    return (
        <AuthenticatedUserDataContext.Provider value={value}>
            {children}
        </AuthenticatedUserDataContext.Provider>
    );
}

export function useAuthenticatedUserData() {
    const context = useContext(AuthenticatedUserDataContext);
    if (context === undefined) {
        throw new Error('useAuthenticatedUserData must be used within an AuthenticatedUserDataProvider');
    }
    return context;
}
