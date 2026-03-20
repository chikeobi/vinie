import {
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
    writeBatch,
} from 'firebase/firestore';
import { db } from '@/services/firebaseConfig';

export type Role = 'admin' | 'manager' | 'salesperson';
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';
export type BillingCycle = 'monthly' | 'yearly';

export interface UserProfile {
    id: string;
    email: string;
    name: string;
    status: 'active' | 'disabled';
    currentDealershipId: string;
}

export interface Dealership {
    id: string;
    name: string;
    status: 'active' | 'inactive';
    subscriptionStatus: SubscriptionStatus;
    billingCycle: BillingCycle;
    subscriptionGraceUntil: string | null;
}

export interface Membership {
    id: string;
    userId: string;
    dealershipId: string;
    role: Role;
    isActive: boolean;
}

export interface AccessBundle {
    userProfile: UserProfile;
    membership: Membership;
    dealership: Dealership;
}

export interface TeamMember {
    membershipId: string;
    userId: string;
    name: string;
    email: string;
    role: Role;
    isActive: boolean;
}

export interface PendingInvite {
    id: string;
    code: string;
    email: string;
    role: Role;
    status: 'pending' | 'accepted' | 'canceled';
    expiresAt: Date | null;
    createdAt: Date | null;
}

export interface DashboardMetrics {
    totalMembers: number;
    activeMembers: number;
    inactiveMembers: number;
    pendingInvites: number;
    managers: number;
    salespeople: number;
}

interface AdminSignupParams {
    userId: string;
    email: string;
    fullName: string;
    dealershipName: string;
}

interface InviteSignupParams {
    userId: string;
    email: string;
    fullName: string;
    inviteCode: string;
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();
const generateInviteCode = () => Math.random().toString(36).slice(2, 8).toUpperCase();

export async function createDealershipWithAdmin({ userId, email, fullName, dealershipName }: AdminSignupParams): Promise<void> {
    const dealershipRef = doc(collection(db, 'dealerships'));
    const userRef = doc(db, 'users', userId);
    const membershipRef = doc(db, 'memberships', `${userId}_${dealershipRef.id}`);

    await setDoc(dealershipRef, {
        name: dealershipName.trim(),
        status: 'active',
        subscriptionStatus: 'trialing',
        billingCycle: 'monthly',
        subscriptionGraceUntil: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    await setDoc(userRef, {
        email: normalizeEmail(email),
        name: fullName.trim(),
        status: 'active',
        currentDealershipId: dealershipRef.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    await setDoc(membershipRef, {
        userId,
        dealershipId: dealershipRef.id,
        role: 'admin',
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
}

export async function acceptInviteAndCreateMembership({ userId, email, fullName, inviteCode }: InviteSignupParams): Promise<void> {
    const inviteQuery = query(
        collection(db, 'invites'),
        where('code', '==', inviteCode.trim().toUpperCase()),
        where('status', '==', 'pending'),
        limit(1),
    );
    const inviteSnapshot = await getDocs(inviteQuery);

    if (inviteSnapshot.empty) {
        throw new Error('Invite code is invalid or already used.');
    }

    const inviteDoc = inviteSnapshot.docs[0];
    const inviteData = inviteDoc.data();
    const invitedEmail = normalizeEmail(inviteData.email ?? '');

    if (invitedEmail !== normalizeEmail(email)) {
        throw new Error('Use the same email address that was invited.');
    }

    const expiresAt = inviteData.expiresAt?.toDate?.();
    if (expiresAt && expiresAt < new Date()) {
        throw new Error('Invite code has expired. Ask your manager for a new one.');
    }

    const dealershipId = inviteData.dealershipId as string;
    const role = (inviteData.role as Role) || 'salesperson';

    const userRef = doc(db, 'users', userId);
    const membershipRef = doc(db, 'memberships', `${userId}_${dealershipId}`);

    await setDoc(userRef, {
        email: normalizeEmail(email),
        name: fullName.trim(),
        status: 'active',
        currentDealershipId: dealershipId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    await setDoc(membershipRef, {
        userId,
        dealershipId,
        role,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'invites', inviteDoc.id), {
        status: 'accepted',
        acceptedBy: userId,
        acceptedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
}

export async function getAccessBundle(userId: string): Promise<AccessBundle | null> {
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (!userSnap.exists()) {
        return null;
    }

    const userProfile = { id: userSnap.id, ...userSnap.data() } as UserProfile;
    const membershipQuery = query(
        collection(db, 'memberships'),
        where('userId', '==', userId),
        where('dealershipId', '==', userProfile.currentDealershipId),
        limit(1),
    );
    const membershipSnaps = await getDocs(membershipQuery);

    if (membershipSnaps.empty) {
        return null;
    }

    const membership = {
        id: membershipSnaps.docs[0].id,
        ...membershipSnaps.docs[0].data(),
    } as Membership;

    const dealershipSnap = await getDoc(doc(db, 'dealerships', membership.dealershipId));
    if (!dealershipSnap.exists()) {
        return null;
    }

    const dealership = { id: dealershipSnap.id, ...dealershipSnap.data() } as Dealership;
    return { userProfile, membership, dealership };
}

export function hasActiveSubscription(dealership: Dealership): boolean {
    return dealership.subscriptionStatus === 'active' || dealership.subscriptionStatus === 'trialing';
}

export async function createInvite(dealershipId: string, email: string, role: Role, createdByUserId: string): Promise<string> {
    const code = generateInviteCode();
    const inviteRef = doc(collection(db, 'invites'));

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await setDoc(inviteRef, {
        code,
        dealershipId,
        email: normalizeEmail(email),
        role,
        status: 'pending',
        expiresAt,
        createdByUserId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    return code;
}

export async function listPendingInvites(dealershipId: string): Promise<PendingInvite[]> {
    const inviteQuery = query(
        collection(db, 'invites'),
        where('dealershipId', '==', dealershipId),
        where('status', '==', 'pending'),
    );
    const inviteSnaps = await getDocs(inviteQuery);

    const pendingInvites = inviteSnaps.docs.map((inviteDoc) => {
        const invite = inviteDoc.data();

        return {
            id: inviteDoc.id,
            code: invite.code,
            email: invite.email,
            role: invite.role,
            status: invite.status,
            expiresAt: invite.expiresAt?.toDate?.() ?? null,
            createdAt: invite.createdAt?.toDate?.() ?? null,
        } as PendingInvite;
    });

    return pendingInvites.sort((left, right) => {
        const leftTime = left.createdAt?.getTime() ?? 0;
        const rightTime = right.createdAt?.getTime() ?? 0;
        return rightTime - leftTime;
    });
}

export async function cancelInvite(inviteId: string): Promise<void> {
    await updateDoc(doc(db, 'invites', inviteId), {
        status: 'canceled',
        updatedAt: serverTimestamp(),
    });
}

export async function resendInvite(inviteId: string): Promise<string> {
    const nextCode = generateInviteCode();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await updateDoc(doc(db, 'invites', inviteId), {
        code: nextCode,
        expiresAt,
        resentAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    return nextCode;
}

export async function listTeamMembers(dealershipId: string): Promise<TeamMember[]> {
    const membershipQuery = query(collection(db, 'memberships'), where('dealershipId', '==', dealershipId));
    const membershipSnaps = await getDocs(membershipQuery);

    const members = await Promise.all(
        membershipSnaps.docs.map(async (membershipDoc) => {
            const membershipData = membershipDoc.data();
            const userSnap = await getDoc(doc(db, 'users', membershipData.userId as string));
            const userData = userSnap.exists() ? userSnap.data() : { name: 'Unknown', email: 'Unknown' };

            return {
                membershipId: membershipDoc.id,
                userId: membershipData.userId,
                name: userData.name,
                email: userData.email,
                role: membershipData.role,
                isActive: membershipData.isActive,
            } as TeamMember;
        }),
    );

    return members.sort((left, right) => left.name.localeCompare(right.name));
}

export async function setMembershipActive(membershipId: string, isActive: boolean): Promise<void> {
    await updateDoc(doc(db, 'memberships', membershipId), {
        isActive,
        updatedAt: serverTimestamp(),
    });
}

export async function setSubscriptionPlan(
    dealershipId: string,
    status: SubscriptionStatus,
    billingCycle: BillingCycle,
): Promise<void> {
    await updateDoc(doc(db, 'dealerships', dealershipId), {
        subscriptionStatus: status,
        billingCycle,
        updatedAt: serverTimestamp(),
    });
}

export async function getDealershipDashboardMetrics(dealershipId: string): Promise<DashboardMetrics> {
    const [members, invites] = await Promise.all([
        listTeamMembers(dealershipId),
        listPendingInvites(dealershipId),
    ]);

    const activeMembers = members.filter((member) => member.isActive).length;
    const managers = members.filter((member) => member.role === 'manager' || member.role === 'admin').length;
    const salespeople = members.filter((member) => member.role === 'salesperson').length;

    return {
        totalMembers: members.length,
        activeMembers,
        inactiveMembers: members.length - activeMembers,
        pendingInvites: invites.length,
        managers,
        salespeople,
    };
}

export async function deleteUserAccountData(userId: string): Promise<void> {
    const userRef = doc(db, 'users', userId);
    const batch = writeBatch(db);

    const membershipsQuery = query(collection(db, 'memberships'), where('userId', '==', userId));
    const membershipSnaps = await getDocs(membershipsQuery);
    membershipSnaps.docs.forEach((membershipDoc) => {
        batch.delete(membershipDoc.ref);
    });

    batch.delete(userRef);
    await batch.commit();
}
