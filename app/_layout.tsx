import { Stack, useSegments, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, View, useColorScheme } from 'react-native';
import { useEffect } from 'react';
import { Colors } from '@/constants/Colors';

function RootLayoutNav() {
    const { actualTheme } = useTheme();
    const { user, loading, accessReason } = useAuth();
    const theme = Colors[actualTheme];
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        const inAuthGroup = segments[0] === '(auth)';
        const onSubscriptionScreen = segments[0] === 'subscription';

        if (!user && !inAuthGroup) {
            router.replace('/(auth)/login');
            return;
        }

        if (user && accessReason !== 'ok' && !onSubscriptionScreen) {
            router.replace('/subscription');
            return;
        } else if (user && inAuthGroup) {
            router.replace('/(tabs)');
        }
    }, [loading, user, segments, router, accessReason]);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
                <ActivityIndicator size="large" color={theme.tint} />
            </View>
        );
    }

    return (
        <>
            <Stack screenOptions={{ headerShown: false, headerBackTitle: '' }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false, headerBackTitle: '' }} />
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            </Stack>
            <StatusBar style={actualTheme === 'dark' ? 'light' : 'dark'} translucent />
        </>
    );
}

export default function RootLayout() {
    // Use system color scheme for the outermost background (safe area zones)
    // so the edges match the theme even before ThemeProvider resolves saved preference
    const systemScheme = useColorScheme();
    const bg = Colors[systemScheme ?? 'dark'].background;

    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: bg }}>
            <ThemeProvider>
                <AuthProvider>
                    <RootLayoutNav />
                </AuthProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}
