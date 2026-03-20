import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useState } from 'react';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
    const router = useRouter();
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Missing fields', 'Enter your email and password.');
            return;
        }

        try {
            setLoading(true);
            await login(email, password);
            setLoading(false);
            router.replace('/(tabs)');
        } catch (error) {
            setLoading(false);
            const message = error instanceof Error ? error.message : 'Unable to sign in right now.';
            Alert.alert('Sign in failed', message);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.content}>
                <Text style={[styles.title, { color: theme.text }]}>Welcome Back</Text>
                <Text style={[styles.subtitle, { color: theme.icon }]}>Sign in to continue</Text>

                <Input
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    label="Email Address"
                />
                <Input
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    label="Password"
                />

                <Button title="Sign In" onPress={handleLogin} loading={loading} />

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: theme.icon }]}>Don't have an account? </Text>
                    <Link href="/(auth)/signup" asChild>
                        <TouchableOpacity>
                            <Text style={[styles.link, { color: theme.tint }]}>Sign Up</Text>
                        </TouchableOpacity>
                    </Link>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 32,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 24,
    },
    footerText: {
    },
    link: {
        fontWeight: '600',
    },
});
