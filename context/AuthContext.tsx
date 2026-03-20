import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
    createUserWithEmailAndPassword,
    deleteUser,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/services/firebaseConfig';
import {
    acceptInviteAndCreateMembership,
    AccessBundle,
    createDealershipWithAdmin,
    deleteUserAccountData,
    getAccessBundle,
    hasActiveSubscription,
} from '@/services/accessService';

type AccessReason =
    | 'ok'
    | 'missing_profile'
    | 'membership_inactive'
    | 'subscription_inactive';

interface SignupPayload {
    fullName: string;
    email: string;
    password: string;
    dealershipName?: string;
    inviteCode?: string;
}

interface AuthContextValue {
    user: User | null;
    accessBundle: AccessBundle | null;
    loading: boolean;
    accessReason: AccessReason;
    login: (email: string, password: string) => Promise<void>;
    signup: (payload: SignupPayload) => Promise<void>;
    logout: () => Promise<void>;
    deleteAccount: () => Promise<void>;
    refreshAccess: (userId?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
    user: null,
    accessBundle: null,
    loading: true,
    accessReason: 'ok',
    login: async () => undefined,
    signup: async () => undefined,
    logout: async () => undefined,
    deleteAccount: async () => undefined,
    refreshAccess: async () => undefined,
});

const getAccessReason = (bundle: AccessBundle | null): AccessReason => {
    if (!bundle) return 'missing_profile';
    if (!bundle.membership.isActive) return 'membership_inactive';
    if (!hasActiveSubscription(bundle.dealership)) return 'subscription_inactive';
    return 'ok';
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [accessBundle, setAccessBundle] = useState<AccessBundle | null>(null);
    const [loading, setLoading] = useState(true);
    const [accessReason, setAccessReason] = useState<AccessReason>('ok');

    const refreshAccess = async (userId?: string): Promise<void> => {
        const id = userId ?? auth?.currentUser?.uid;
        if (!id) {
            setAccessBundle(null);
            setAccessReason('ok');
            return;
        }

        const bundle = await getAccessBundle(id);
        setAccessBundle(bundle);
        setAccessReason(getAccessReason(bundle));
    };

    useEffect(() => {
        if (!isFirebaseConfigured || !auth) {
            // No Firebase — mock a logged-in user so the UI is previewable
            setUser({ uid: 'mock-user' } as User);
            setAccessReason('ok');
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);

            if (!firebaseUser) {
                setAccessBundle(null);
                setAccessReason('ok');
                setLoading(false);
                return;
            }

            await refreshAccess(firebaseUser.uid);
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const login = async (email: string, password: string): Promise<void> => {
        await signInWithEmailAndPassword(auth, email.trim(), password);
    };

    const signup = async ({ fullName, email, password, dealershipName, inviteCode }: SignupPayload): Promise<void> => {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);

        if (inviteCode?.trim()) {
            await acceptInviteAndCreateMembership({
                userId: credential.user.uid,
                email,
                fullName,
                inviteCode,
            });
        } else {
            if (!dealershipName?.trim()) {
                throw new Error('Dealership name is required when creating a new account.');
            }

            await createDealershipWithAdmin({
                userId: credential.user.uid,
                email,
                fullName,
                dealershipName,
            });
        }

        await refreshAccess(credential.user.uid);
    };

    const logout = async (): Promise<void> => {
        await signOut(auth);
    };

    const deleteAccount = async (): Promise<void> => {
        const currentUser = auth.currentUser;
        if (!currentUser) {
            throw new Error('No signed-in user found.');
        }

        await deleteUserAccountData(currentUser.uid);

        try {
            await deleteUser(currentUser);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unable to delete account right now.';
            if (message.includes('requires-recent-login')) {
                throw new Error('For security, please sign out and sign back in, then try deleting your account again.');
            }
            throw error;
        }

        setUser(null);
        setAccessBundle(null);
        setAccessReason('ok');
    };

    const value = useMemo(
        () => ({ user, accessBundle, loading, accessReason, login, signup, logout, deleteAccount, refreshAccess }),
        [user, accessBundle, loading, accessReason],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
