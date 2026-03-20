import { Stack } from 'expo-router';

export default function HistoryLayout() {
    return (
        <Stack initialRouteName="index" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="result/[vin]" options={{ headerShown: false }} />
        </Stack>
    );
}
