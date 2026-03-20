import { Tabs } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Home, Scan, History, Settings } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: theme.background, shadowColor: 'transparent', elevation: 0 },
                headerTitleStyle: { color: theme.text, fontWeight: '700', fontSize: 17 },
                tabBarShowLabel: true,
                tabBarActiveTintColor: theme.tint,
                tabBarInactiveTintColor: theme.tabIconDefault,
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 52 + insets.bottom,
                    backgroundColor: theme.background,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: theme.border,
                    elevation: 0,
                    shadowOpacity: 0,
                    paddingBottom: insets.bottom || 8,
                    paddingTop: 8,
                },
                sceneContainerStyle: {
                    backgroundColor: theme.background,
                },
            }}>
            <Tabs.Screen
                name="index"
                options={{
                    headerShown: false,
                    title: 'Home',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Home color={color} size={size} strokeWidth={focused ? 2.5 : 1.75} />
                    ),
                }}
            />
            <Tabs.Screen
                name="scan"
                options={{
                    headerShown: true,
                    title: 'Scan',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Scan color={color} size={size} strokeWidth={focused ? 2.5 : 1.75} />
                    ),
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    headerShown: false,
                    title: 'History',
                    tabBarIcon: ({ color, size, focused }) => (
                        <History color={color} size={size} strokeWidth={focused ? 2.5 : 1.75} />
                    ),
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    headerShown: true,
                    title: 'Settings',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Settings color={color} size={size} strokeWidth={focused ? 2.5 : 1.75} />
                    ),
                }}
            />
        </Tabs>
    );
}
