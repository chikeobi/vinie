import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'expo-router';
import { CheckCircle, Pin } from 'lucide-react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PINNED_CAR = {
    vin: 'MOCKVIN123456789',
    year: 2023,
    make: 'Porsche',
    model: '911',
    trim: 'GT3 RS',
    mileage: '12,450 miles',
    price: '$295,000',
    image: 'https://cdn.motor1.com/images/mgl/KbbV9/s3/2023-porsche-911-gt3-rs.jpg',
    mpgCity: 23,
    mpgHwy: 33,
    engine: '3.6L V6',
    drivetrain: 'AWD',
    highlights: [
        'Best MPG in its category',
        'Best backseat leg room',
        '20k mi or 2 years Warranty still left',
    ],
};

export default function HomeScreen() {
    const { actualTheme } = useTheme();
    const c = Colors[actualTheme];
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [imageError, setImageError] = useState(false);

    const specPills = [PINNED_CAR.engine, PINNED_CAR.drivetrain, `${PINNED_CAR.mpgCity}/${PINNED_CAR.mpgHwy} MPG`];
    const isDark = actualTheme === 'dark';

    return (
        <View style={[styles.container, { backgroundColor: c.background }]}>
            {/* Custom Header */}
            <View style={[styles.header, { paddingTop: insets.top, borderBottomColor: c.border }]}>
                <View style={styles.headerSide} />
                <Text style={[styles.logo, { color: c.text }]}>VINIE</Text>
                <View style={styles.headerSide} />
            </View>

            <ScrollView
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 72 }]}
                showsVerticalScrollIndicator={false}
            >
                {/* Section label */}
                <View style={styles.sectionLabel}>
                    <Pin size={13} color={c.icon} />
                    <Text style={[styles.sectionLabelText, { color: c.icon }]}>PINNED</Text>
                </View>

                {/* Car Card */}
                <TouchableOpacity
                    style={[
                        styles.card,
                        {
                            backgroundColor: c.card,
                            borderColor: c.border,
                            shadowOpacity: isDark ? 0 : 0.09,
                            elevation: isDark ? 0 : 5,
                        },
                    ]}
                    onPress={() => router.push(`/(tabs)/history/result/${PINNED_CAR.vin}`)}
                    activeOpacity={0.88}
                >
                    {/* Full-width image */}
                    {imageError || !PINNED_CAR.image ? (
                        <View style={[styles.imgPlaceholder, { backgroundColor: c.border }]}>
                            <Text style={[styles.imgPlaceholderText, { color: c.icon }]}>NO IMAGE</Text>
                        </View>
                    ) : (
                        <Image
                            source={{ uri: PINNED_CAR.image }}
                            style={styles.cardImg}
                            resizeMode="cover"
                            onError={() => setImageError(true)}
                        />
                    )}

                    <View style={styles.cardBody}>
                        {/* Name & Price row */}
                        <View style={styles.nameRow}>
                            <Text style={[styles.carName, { color: c.text }]} numberOfLines={1}>
                                {PINNED_CAR.year} {PINNED_CAR.make} {PINNED_CAR.model}
                            </Text>
                            <Text style={[styles.price, { color: c.text }]}>{PINNED_CAR.price}</Text>
                        </View>

                        {/* VIN & Mileage */}
                        <View style={styles.metaRow}>
                            <Text style={[styles.metaVin, { color: c.icon }]} numberOfLines={1} ellipsizeMode="middle">
                                {PINNED_CAR.vin}
                            </Text>
                            <Text style={[styles.metaMileage, { color: c.icon }]}>{PINNED_CAR.mileage}</Text>
                        </View>

                        {/* Spec pills */}
                        <View style={styles.pills}>
                            {specPills.map(pill => (
                                <View key={pill} style={[styles.pill, { borderColor: c.border, backgroundColor: c.background }]}>
                                    <Text style={[styles.pillText, { color: c.text }]}>{pill}</Text>
                                </View>
                            ))}
                        </View>

                        <View style={[styles.sep, { backgroundColor: c.border }]} />

                        {/* Highlights */}
                        <Text style={[styles.highlightTitle, { color: c.text }]}>Highlights</Text>
                        <View style={styles.highlightList}>
                            {PINNED_CAR.highlights.map(h => (
                                <View key={h} style={styles.highlightItem}>
                                    <CheckCircle size={15} color={c.success} strokeWidth={2.5} />
                                    <Text style={[styles.highlightText, { color: c.text }]}>{h}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Actions */}
                        <View style={styles.actions}>
                            <TouchableOpacity
                                style={[styles.unpinBtn, { borderColor: c.border }]}
                                onPress={() => Alert.alert('Unpinned', 'This item has been unpinned.')}
                            >
                                <Text style={[styles.unpinText, { color: c.icon }]}>Unpin</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.detailBtn, { backgroundColor: c.tint }]}
                                onPress={() => router.push(`/(tabs)/history/result/${PINNED_CAR.vin}`)}
                            >
                                <Text style={[styles.detailBtnText, { color: isDark ? '#000' : '#fff' }]}>
                                    See Details
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingBottom: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    headerSide: {
        flex: 1,
        alignItems: 'flex-end',
    },
    logo: {
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: 3,
    },
content: {
        padding: 20,
    },
    sectionLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: 12,
    },
    sectionLabelText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1.5,
    },
    card: {
        borderRadius: 20,
        borderWidth: StyleSheet.hairlineWidth,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 16,
    },
    cardImg: {
        width: '100%',
        height: 210,
    },
    imgPlaceholder: {
        width: '100%',
        height: 210,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imgPlaceholderText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1.5,
    },
    cardBody: {
        padding: 18,
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 5,
    },
    carName: {
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
        lineHeight: 24,
    },
    price: {
        fontSize: 18,
        fontWeight: '800',
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        marginBottom: 14,
    },
    metaVin: {
        fontSize: 13,
        fontWeight: '500',
        flex: 1,
    },
    metaMileage: {
        fontSize: 13,
        fontWeight: '500',
    },
    pills: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    pill: {
        paddingVertical: 6,
        paddingHorizontal: 13,
        borderRadius: 999,
        borderWidth: 1,
    },
    pillText: {
        fontSize: 12,
        fontWeight: '600',
    },
    sep: {
        height: StyleSheet.hairlineWidth,
        marginVertical: 16,
    },
    highlightTitle: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.2,
        marginBottom: 8,
    },
    highlightList: {
        gap: 8,
        marginBottom: 18,
    },
    highlightItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    highlightText: {
        fontSize: 14,
        flex: 1,
        lineHeight: 20,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
    },
    unpinBtn: {
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 12,
        borderWidth: 1,
    },
    unpinText: {
        fontSize: 14,
        fontWeight: '600',
    },
    detailBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    detailBtnText: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
});
