import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import { getCarDetails, CarDetails } from '@/services/vinService';
import { Colors } from '@/constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/ThemeContext';
import { CheckCircle, ChevronLeft } from 'lucide-react-native';

export default function ResultScreen() {
    const { vin } = useLocalSearchParams<{ vin: string }>();
    const [car, setCar] = useState<CarDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];

    useEffect(() => {
        const normalized = vin?.trim().toUpperCase();
        if (normalized) {
            getCarDetails(normalized)
                .then((details) => {
                    setCar(details);
                    setLoading(false);
                })
                .catch(() => {
                    setCar(null);
                    setLoading(false);
                });
        } else {
            setCar(null);
            setLoading(false);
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

    const performanceItems = [
        { label: 'Engine', value: '3.6L V6' },
        { label: 'MPG', value: '23 city / 33 hwy' },
        { label: 'Drivetrain', value: 'AWD' },
        { label: 'Horsepower', value: '345 hp' },
        { label: 'Torque', value: '345 lb-ft' },
        { label: 'Towing Capacity', value: '13k lbs' },
    ];

    const features = ['14.5 Gallon Tank'];
    const highlights = [
        'Best MPG in its category',
        'Best backseat leg room',
        '20k mi or 2 years Warranty still left',
    ];
    const warrantyLeft = [
        '1 year 4 months limited warranty',
        '2 year or 32,000 miles Powertrain',
    ];
    const vehicleHistory = [
        { label: 'Title', value: 'Clean title' },
        { label: 'Accident', value: 'No accident reported' },
        { label: 'Owner(s)', value: '2 Owner(s)' },
        { label: 'Origin', value: 'From AZ, CA' },
    ];
    const similarCars = [
        { name: '2023 Toyota RAV4', miles: '12k miles', price: '$32,556' },
        { name: '2024 Honda CRV', miles: '26k miles', price: '$20,877' },
        { name: '2023 Tesla Model 3', miles: '34k miles', price: '$34,556' },
    ];

    const backButton = () => (
        <TouchableOpacity onPress={() => router.back()} style={{ paddingRight: 8 }}>
            <ChevronLeft size={24} color={theme.text} />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['bottom']}>
            <Stack.Screen options={{
                headerShown: true,
                title: 'Details',
                headerLeft: backButton,
                headerStyle: { backgroundColor: theme.background },
                headerTintColor: theme.text,
            }} />

            <View style={styles.mainContainer}>
                <ScrollView contentContainerStyle={styles.content}>

                    <View style={[styles.detailsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={styles.mainRow}>
                            <Image source={{ uri: car.imageUrl }} style={styles.mainImage} resizeMode="cover" />
                            <View style={styles.mainInfo}>
                                <Text style={[styles.title, { color: theme.text }]} numberOfLines={1} ellipsizeMode="tail">
                                    {car.year} {car.make} {car.model}
                                </Text>
                                <Text style={[styles.meta, { color: theme.icon }]} numberOfLines={1} ellipsizeMode="middle">
                                    VIN {car.vin}
                                </Text>
                                <Text style={[styles.meta, { color: theme.icon }]}>{car.mileage ?? '—'}</Text>
                                <Text style={[styles.price, { color: theme.text }]}>{car.marketPrice}</Text>
                            </View>
                        </View>

                        <View style={{ height: 12 }} />
                        <SectionBlock title="Performance" theme={theme}>
                            {performanceItems.map((item) => (
                                <InfoRow key={item.label} label={item.label} value={item.value} theme={theme} />
                            ))}
                        </SectionBlock>

                        <SectionBlock title="Features" theme={theme}>
                            {features.map((item) => (
                                <InfoRow key={item} label={item} value="" theme={theme} />
                            ))}
                        </SectionBlock>

                        <SectionBlock title="Highlights" theme={theme}>
                            {highlights.map((item) => (
                                <View key={item} style={styles.highlightRow}>
                                    <CheckCircle size={16} color={theme.tint} />
                                    <Text style={[styles.highlightText, { color: theme.text }]}>{item}</Text>
                                </View>
                            ))}
                        </SectionBlock>

                        <SectionBlock title="Warranty left" theme={theme}>
                            {warrantyLeft.map((item) => (
                                <InfoRow key={item} label={item} value="" theme={theme} />
                            ))}
                        </SectionBlock>

                        <SectionBlock title="Vehicle History" theme={theme}>
                            <View style={styles.historyGrid}>
                                {vehicleHistory.map((item) => (
                                    <View key={item.label} style={[styles.historyItem, { borderColor: theme.border, backgroundColor: theme.card }]}>
                                        <Text style={[styles.historyLabel, { color: theme.icon }]}>{item.label}</Text>
                                        <Text style={[styles.historyValue, { color: theme.text }]}>{item.value}</Text>
                                    </View>
                                ))}
                            </View>
                        </SectionBlock>

                        <SectionBlock title="Market Insight" theme={theme}>
                            <View style={[styles.marketCard, { borderColor: theme.border, backgroundColor: theme.card }]}>
                                <View style={styles.marketRow}>
                                    <Text style={[styles.marketLabel, { color: theme.icon }]}>Current Price</Text>
                                    <Text style={[styles.marketPrice, { color: theme.text }]}>{car.marketPrice}</Text>
                                </View>
                                <TouchableOpacity
                                    style={[styles.chartPlaceholder, { backgroundColor: theme.background, borderColor: theme.border }]}
                                    onPress={() => alert('Price history chart coming soon')}
                                >
                                    <Text style={{ color: theme.icon, fontSize: 12 }}>Price history chart (tap)</Text>
                                </TouchableOpacity>
                                <View style={styles.marketStats}>
                                    <InfoRow label="Days in stock" value={`${car.daysInStock}`} theme={theme} />
                                </View>
                            </View>
                        </SectionBlock>

                        <SectionBlock title="Similar cars within 25 mile radius" theme={theme}>
                            <View style={[styles.table, { borderColor: theme.border }]}>
                                <View style={[styles.tableHeader, { backgroundColor: theme.card }]}>
                                    <Text style={[styles.tableHeaderText, { color: theme.icon }]}>Vehicle</Text>
                                    <Text style={[styles.tableHeaderText, { color: theme.icon }]}>Miles</Text>
                                    <Text style={[styles.tableHeaderText, { color: theme.icon }]}>Price</Text>
                                </View>
                                {similarCars.map((row) => (
                                    <TouchableOpacity
                                        key={row.name}
                                        style={[styles.tableRow, { borderColor: theme.border }]}
                                        onPress={() => alert(`Compare ${row.name} coming soon`)}
                                    >
                                        <Text style={[styles.tableCell, { color: theme.text }]}>{row.name}</Text>
                                        <Text style={[styles.tableCell, { color: theme.icon }]}>{row.miles}</Text>
                                        <Text style={[styles.tableCell, { color: theme.text }]}>{row.price}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <Text style={[styles.compareHint, { color: theme.icon }]}>Click one to compare</Text>
                        </SectionBlock>

                        <View style={{ height: 16 }} />
                        <TouchableOpacity style={[styles.compareButton, { backgroundColor: theme.tint }]} onPress={() => alert('Compare feature coming soon!')}>
                            <Text style={styles.compareButtonText}>Compare</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ height: 24 }} />
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}


function SectionBlock({ title, children, theme }: { title: string, children: React.ReactNode, theme: any }) {
    return (
        <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {children}
            </View>
        </View>
    );
}

function InfoRow({ label, value, theme }: { label: string, value: string, theme: any }) {
    return (
        <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.text }]}>{label}</Text>
            {value ? <Text style={[styles.infoValue, { color: theme.icon }]}>{value}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    mainContainer: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 16,
        paddingTop: 12,
    },
    errorText: {
        textAlign: 'center',
        marginTop: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
    },
    meta: {
        fontSize: 14,
        marginTop: 6,
    },
    price: {
        fontSize: 18,
        fontWeight: '700',
        marginTop: 10,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    sectionCard: {
        paddingVertical: 8,
        gap: 10,
    },
    detailsCard: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
    },
    mainRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    mainImage: {
        width: '32%',
        aspectRatio: 1,
        borderRadius: 12,
    },
    mainInfo: {
        flex: 1,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.06)',
    },
    infoLabel: {
        fontSize: 14,
        fontWeight: '600',
    },
    infoValue: {
        fontSize: 14,
    },
    highlightRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 4,
    },
    highlightText: {
        fontSize: 14,
        fontWeight: '500',
    },
    historyGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    historyItem: {
        flexBasis: '48%',
        maxWidth: '48%',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
    },
    historyLabel: {
        fontSize: 12,
        color: '#888',
    },
    historyValue: {
        fontSize: 14,
        fontWeight: '700',
        marginTop: 4,
    },
    marketCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: 'center',
    },
    marketRow: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    marketPrice: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
    },
    marketLabel: {
        fontSize: 14,
        marginBottom: 8,
    },
    chartPlaceholder: {
        width: '100%',
        height: 100,
        borderRadius: 10,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    marketStats: {
        width: '100%',
        gap: 8,
    },
    table: {
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    tableHeader: {
        flexDirection: 'row',
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    tableHeaderText: {
        flex: 1,
        fontSize: 12,
        fontWeight: '700',
    },
    tableRow: {
        flexDirection: 'row',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderTopWidth: 1,
    },
    tableCell: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
    },
    compareHint: {
        fontSize: 12,
        marginTop: 8,
    },
    compareButton: {
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 8,
    },
    compareButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
