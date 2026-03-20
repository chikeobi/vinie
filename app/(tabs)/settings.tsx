import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Colors } from '@/constants/Colors';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import Button from '@/components/Button';
import { clearScannedCars } from '@/services/scannedCarsStorage';
import { useAuth } from '@/context/AuthContext';

export default function SettingsScreen() {
    const router = useRouter();
    const { theme: currentThemeMode, setTheme, actualTheme } = useTheme();
    const { logout, deleteAccount, accessBundle } = useAuth();
    const theme = Colors[actualTheme];
    const [radius, setRadius] = useState(25);
    const [signingOut, setSigningOut] = useState(false);
    const [deletingAccount, setDeletingAccount] = useState(false);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const savedRadius = await AsyncStorage.getItem('radius');
            if (savedRadius) setRadius(parseInt(savedRadius));
        } catch (e) {
            console.error('Failed to load settings');
        }
    };

    const saveRadius = async (newRadius: number) => {
        setRadius(newRadius);
        await AsyncStorage.setItem('radius', newRadius.toString());
    };

    const handleSignOut = async () => {
        if (signingOut) return;
        setSigningOut(true);
        try {
            await logout();
            await Promise.all([
                AsyncStorage.removeItem('radius'),
                clearScannedCars(),
            ]);
            router.replace('/(auth)/login');
        } catch (e) {
            Alert.alert('Sign out failed', 'Please try again.');
        } finally {
            setSigningOut(false);
        }
    };

    const handleDeleteAccount = () => {
        if (deletingAccount) return;

        Alert.alert(
            'Delete account?',
            'This permanently removes your account and cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        Alert.alert(
                            'Final confirmation',
                            'Are you absolutely sure you want to delete your account?',
                            [
                                { text: 'No', style: 'cancel' },
                                {
                                    text: 'Yes, delete',
                                    style: 'destructive',
                                    onPress: async () => {
                                        setDeletingAccount(true);
                                        try {
                                            await deleteAccount();
                                            await Promise.all([
                                                AsyncStorage.removeItem('radius'),
                                                clearScannedCars(),
                                            ]);
                                            router.replace('/(auth)/login');
                                        } catch (error) {
                                            const message = error instanceof Error ? error.message : 'Unable to delete account right now.';
                                            Alert.alert('Delete failed', message);
                                        } finally {
                                            setDeletingAccount(false);
                                        }
                                    },
                                },
                            ],
                        );
                    },
                },
            ],
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView contentContainerStyle={styles.content}>

                {/* Search Preferences Section */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionHeader}>SEARCH RADIUS</Text>
                    <View style={[styles.section, { backgroundColor: theme.card }]}>
                        <View style={styles.rowContent}>
                            <View style={styles.buttonGroup}>
                                {[25, 50, 100].map((r) => (
                                    <Button
                                        key={r}
                                        title={`${r} mi`}
                                        onPress={() => saveRadius(r)}
                                        variant={radius === r ? 'primary' : 'outline'}
                                    />
                                ))}
                            </View>
                        </View>
                    </View>
                </View>

                {/* Appearance Section */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionHeader}>THEME</Text>
                    <View style={[styles.section, { backgroundColor: theme.card }]}>
                        <View style={styles.rowContent}>
                            <View style={styles.buttonGroup}>
                                {(['system', 'light', 'dark'] as const).map((t) => (
                                    <Button
                                        key={t}
                                        title={t === 'system' ? 'Auto' : t.charAt(0).toUpperCase() + t.slice(1)}
                                        onPress={() => setTheme(t)}
                                        variant={currentThemeMode === t ? 'primary' : 'outline'}
                                    />
                                ))}
                            </View>
                        </View>
                    </View>
                </View>

                {/* Actions Section */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionHeader}>DEALERSHIP</Text>
                    <View style={[styles.section, { backgroundColor: theme.card }]}>
                        <TouchableOpacity
                            style={styles.actionItem}
                            onPress={() => router.push('/legal')}
                        >
                            <Text style={[styles.actionLabel, { color: theme.text }]}>Legal & Support</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.actionItem}
                            onPress={() => router.push('/support')}
                        >
                            <Text style={[styles.actionLabel, { color: theme.text }]}>Submit Support Request</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.actionItem}
                            onPress={() => router.push('/dashboard')}
                        >
                            <Text style={[styles.actionLabel, { color: theme.text }]}>Admin Dashboard</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.actionItem}
                            onPress={() => router.push('/team')}
                        >
                            <Text style={[styles.actionLabel, { color: theme.text }]}>Manage Team Access</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.actionItem}
                            onPress={() => router.push('/subscription')}
                        >
                            <Text style={[styles.actionLabel, { color: theme.text }]}>Billing & Plan</Text>
                        </TouchableOpacity>
                        <View style={styles.rowContent}>
                            <Text style={{ color: theme.icon, fontSize: 13 }}>
                                Role: {accessBundle?.membership.role ?? 'unknown'}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.sectionContainer}>
                    <View style={[styles.section, { backgroundColor: theme.card }]}>
                        <TouchableOpacity
                            style={[styles.actionItem, deletingAccount && styles.disabledAction]}
                            onPress={handleDeleteAccount}
                            disabled={deletingAccount}
                        >
                            {deletingAccount ? (
                                <ActivityIndicator color="#FF3B30" />
                            ) : (
                                <Text style={[styles.actionLabel, { color: '#FF3B30' }]}>Delete Account</Text>
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionItem, signingOut && styles.disabledAction]}
                            onPress={handleSignOut}
                            disabled={signingOut}
                        >
                            {signingOut ? (
                                <ActivityIndicator color="#FF3B30" />
                            ) : (
                                <Text style={[styles.actionLabel, { color: '#FF3B30' }]}>Sign Out</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    navBar: {
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 0,
        backgroundColor: 'transparent',
    },
    navTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#000',
    },
    content: {
        paddingVertical: 20,
    },
    sectionContainer: {
        marginBottom: 24,
    },
    sectionHeader: {
        fontSize: 13,
        fontWeight: '400',
        color: '#6D6D72',
        marginBottom: 6,
        marginLeft: 16,
        textTransform: 'uppercase',
    },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        marginHorizontal: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(0, 0, 0, 0.1)',
    },
    rowContent: {
        padding: 16,
    },
    buttonGroup: {
        flexDirection: 'row',
        gap: 8,
    },
    actionItem: {
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    disabledAction: {
        opacity: 0.6,
    },
    actionLabel: {
        fontSize: 17,
        fontWeight: '400',
    },
});
