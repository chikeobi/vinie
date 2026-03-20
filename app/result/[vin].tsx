import { useLocalSearchParams, Stack } from 'expo-router';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';
import { getCarDetails, CarDetails } from '@/services/vinService';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ResultScreen() {
    const { vin } = useLocalSearchParams<{ vin: string }>();
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];
    const [car, setCar] = useState<CarDetails | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (vin) {
            getCarDetails(vin).then((details) => {
                setCar(details);
                setLoading(false);
            });
        }
    }, [vin]);

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.tint} />
            </View>
        );
    }

    if (!car) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <Text style={[styles.errorText, { color: theme.error }]}>Could not load car details.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['bottom']}>
            <Stack.Screen options={{ title: `${car.year} ${car.make} ${car.model}`, headerBackTitle: 'Scan' }} />
            <ScrollView contentContainerStyle={styles.content}>
                {/* Car Bio */}
                <View style={[styles.card, { backgroundColor: theme.card }]}>
                    <Image source={{ uri: car.imageUrl }} style={styles.image} resizeMode="cover" />
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: theme.text }]}>{car.year} {car.make} {car.model}</Text>
                        <Text style={[styles.subtitle, { color: theme.icon }]}>{car.trim}</Text>
                    </View>
                    <View style={styles.specsRow}>
                        <SpecItem label="Engine" value={car.engine} theme={theme} />
                        <SpecItem label="Trans" value={car.transmission} theme={theme} />
                    </View>
                    <View style={styles.specsRow}>
                        <SpecItem label="HP" value={car.horsepower} theme={theme} />
                        <SpecItem label="Torque" value={car.torque} theme={theme} />
                    </View>
                </View>

                {/* Highlights */}
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Highlights</Text>
                <View style={styles.grid}>
                    <HighlightCard title="MPG" value={car.mpg} icon="fuel" theme={theme} />
                    <HighlightCard title="Tank" value={car.tankSize} icon="gauge" theme={theme} />
                </View>

                {/* Market Context */}
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Market Context</Text>
                <View style={[styles.card, { backgroundColor: theme.card }]}>
                    <Text style={[styles.marketPrice, { color: theme.success }]}>{car.marketPrice}</Text>
                    <Text style={[styles.marketLabel, { color: theme.icon }]}>Estimated Market Price</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function SpecItem({ label, value, theme }: { label: string; value: string; theme: any }) {
    return (
        <View style={styles.specItem}>
            <Text style={[styles.specLabel, { color: theme.icon }]}>{label}</Text>
            <Text style={[styles.specValue, { color: theme.text }]}>{value}</Text>
        </View>
    );
}

function HighlightCard({ title, value, theme }: { title: string; value: string; icon?: string; theme: any }) {
    return (
        <View style={[styles.highlightCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.highlightTitle, { color: theme.icon }]}>{title}</Text>
            <Text style={[styles.highlightValue, { color: theme.text }]}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 16,
    },
    errorText: {
        textAlign: 'center',
        marginTop: 20,
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
    },
    image: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        marginBottom: 16,
        backgroundColor: '#333', // Placeholder color
    },
    header: {
        marginBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 18,
    },
    specsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    specItem: {
        flex: 1,
    },
    specLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    specValue: {
        fontSize: 14,
        fontWeight: '500',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    grid: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    highlightCard: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    highlightTitle: {
        fontSize: 14,
        marginBottom: 8,
    },
    highlightValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    marketPrice: {
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    marketLabel: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4,
    },
});
