import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/Colors';
import Button from '@/components/Button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { BillingCycle, setSubscriptionPlan, SubscriptionStatus } from '@/services/accessService';
import { useState } from 'react';
import { AlertCircle, ChevronLeft } from 'lucide-react-native';

export default function SubscriptionScreen() {
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];
    const router = useRouter();
    const { accessBundle, accessReason, refreshAccess, logout } = useAuth();
    const backButton = () => (
        <TouchableOpacity onPress={() => router.back()} style={{ paddingRight: 8 }}>
            <ChevronLeft size={24} color={theme.text} />
        </TouchableOpacity>
    );
    const [saving, setSaving] = useState(false);
    const [signingOut, setSigningOut] = useState(false);

    const role = accessBundle?.membership.role;
    const isAdmin = role === 'admin';

    const handleSignOut = async () => {
        setSigningOut(true);
        try { await logout(); } finally { setSigningOut(false); }
    };

    // ─── Non-admin blocked view ───────────────────────────────────────────────
    if (!isAdmin) {
        const message = accessReason === 'membership_inactive'
            ? 'Your account has been deactivated. Contact your manager to regain access.'
            : `${accessBundle?.dealership.name ?? 'Your dealership'}'s subscription is inactive. Contact your admin to resolve billing.`;

        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
                <Stack.Screen options={{ headerShown: true, title: 'Billing & Plan', headerLeft: backButton, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />
                <View style={styles.blockedContainer}>
                    <AlertCircle size={52} color={theme.icon} />
                    <Text style={[styles.blockedTitle, { color: theme.text }]}>Access Unavailable</Text>
                    <Text style={[styles.blockedMessage, { color: theme.icon }]}>{message}</Text>
                    <Button
                        title={signingOut ? 'Signing out...' : 'Sign Out'}
                        onPress={handleSignOut}
                        variant="outline"
                        loading={signingOut}
                    />
                </View>
            </SafeAreaView>
        );
    }

    // ─── Admin billing view ───────────────────────────────────────────────────
    const subscriptionStatus = accessBundle?.dealership.subscriptionStatus ?? 'past_due';
    const billingCycle = accessBundle?.dealership.billingCycle ?? 'monthly';

    const updatePlan = async (nextStatus: SubscriptionStatus, nextCycle: BillingCycle) => {
        if (!accessBundle?.dealership.id) return;
        try {
            setSaving(true);
            await setSubscriptionPlan(accessBundle.dealership.id, nextStatus, nextCycle);
            await refreshAccess();
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <Stack.Screen options={{ headerShown: true, title: 'Billing & Plan', headerLeft: backButton, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={[styles.title, { color: theme.text }]}>Billing & Plan</Text>
                <Text style={[styles.subtitle, { color: theme.icon }]}>
                    {accessBundle?.dealership.name ?? 'Dealership'}
                </Text>

                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <Text style={[styles.planName, { color: theme.text }]}>Current Status</Text>
                    <Text style={[styles.statusText, {
                        color: subscriptionStatus === 'active' || subscriptionStatus === 'trialing'
                            ? theme.success : theme.error,
                    }]}>
                        {subscriptionStatus.toUpperCase()}
                    </Text>
                    <Text style={[styles.helperText, { color: theme.icon }]}>Billing cycle: {billingCycle}</Text>
                </View>

                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <Text style={[styles.planName, { color: theme.text }]}>Pro Monthly</Text>
                    <Text style={[styles.price, { color: theme.tint }]}>
                        $199<Text style={[styles.period, { color: theme.icon }]}>/store/mo</Text>
                    </Text>
                    <View style={styles.features}>
                        <FeatureItem text="Unlimited VIN lookups" color={theme.text} checkColor={theme.success} />
                        <FeatureItem text="Side-by-side comparisons" color={theme.text} checkColor={theme.success} />
                        <FeatureItem text="Team access controls" color={theme.text} checkColor={theme.success} />
                    </View>
                    <Button
                        title={saving ? 'Updating...' : 'Activate Monthly'}
                        onPress={() => updatePlan('active', 'monthly')}
                        loading={saving}
                    />
                </View>

                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <Text style={[styles.planName, { color: theme.text }]}>Pro Yearly</Text>
                    <Text style={[styles.price, { color: theme.tint }]}>
                        $1,990<Text style={[styles.period, { color: theme.icon }]}>/store/yr</Text>
                    </Text>
                    <Text style={[styles.saveBadge, { backgroundColor: theme.success }]}>Save 20%</Text>
                    <View style={styles.features}>
                        <FeatureItem text="All monthly features" color={theme.text} checkColor={theme.success} />
                        <FeatureItem text="Lower annual price" color={theme.text} checkColor={theme.success} />
                    </View>
                    <Button
                        title={saving ? 'Updating...' : 'Activate Yearly'}
                        onPress={() => updatePlan('active', 'yearly')}
                        variant="outline"
                        loading={saving}
                    />
                </View>

                <Button
                    title={signingOut ? 'Signing out...' : 'Sign Out'}
                    onPress={handleSignOut}
                    variant="outline"
                    loading={signingOut}
                />
            </ScrollView>
        </SafeAreaView>
    );
}

function FeatureItem({ text, color, checkColor }: { text: string; color: string; checkColor: string }) {
    return (
        <View style={styles.featureItem}>
            <Text style={[styles.check, { color: checkColor }]}>✓</Text>
            <Text style={[styles.featureText, { color }]}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    // ── Non-admin blocked layout
    blockedContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 36,
        gap: 16,
    },
    blockedTitle: {
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
    },
    blockedMessage: {
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 8,
    },
    // ── Admin billing layout
    content: {
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 32,
    },
    card: {
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1,
    },
    planName: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    price: {
        fontSize: 36,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    period: {
        fontSize: 16,
        fontWeight: 'normal',
    },
    statusText: {
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 8,
    },
    helperText: {
        fontSize: 13,
        marginBottom: 4,
    },
    saveBadge: {
        color: '#000',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 16,
        fontWeight: 'bold',
        fontSize: 12,
    },
    features: {
        marginBottom: 24,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    check: {
        fontSize: 18,
        marginRight: 8,
    },
    featureText: {
        fontSize: 16,
    },
});
