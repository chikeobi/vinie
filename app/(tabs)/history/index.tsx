import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { useRouter, useFocusEffect } from 'expo-router';
import { useState, useCallback } from 'react';
import { getScannedCars, clearScannedCars } from '@/services/scannedCarsStorage';
import { CarDetails } from '@/services/vinService';
import { Clock, Trash2 } from 'lucide-react-native';

export default function HistoryScreen() {
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];
    const isDark = actualTheme === 'dark';
    const onTint = isDark ? '#000' : '#fff';
    const router = useRouter();
    const [scannedCars, setScannedCars] = useState<CarDetails[]>([]);
    const [imageErrors, setImageErrors] = useState<{ [key: string]: boolean }>({});

    const loadScannedCars = useCallback(async () => {
        const cars = await getScannedCars();
        setScannedCars(cars);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadScannedCars();
        }, [loadScannedCars])
    );

    const handleClearHistory = async () => {
        await clearScannedCars();
        setScannedCars([]);
    };

    const handleImageError = (vin: string) => {
        setImageErrors(prev => ({ ...prev, [vin]: true }));
    };

    if (scannedCars.length === 0) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <View style={styles.emptyContainer}>
                    <Clock size={64} color={theme.icon} style={styles.emptyIcon} />
                    <Text style={[styles.emptyTitle, { color: theme.text }]}>No scans yet</Text>
                    <Text style={[styles.emptySubtitle, { color: theme.icon }]}>
                        Use the Scan tab to start scanning VINs and they'll appear here
                    </Text>
                    <TouchableOpacity
                        style={[styles.scanButton, { backgroundColor: theme.tint }]}
                        onPress={() => router.push('/(tabs)/scan')}
                    >
                        <Text style={[styles.scanButtonText, { color: onTint }]}>Start Scanning</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>History</Text>
                <TouchableOpacity
                    style={[styles.clearButton, { borderColor: theme.border }]}
                    onPress={handleClearHistory}
                >
                    <Trash2 size={16} color={theme.icon} />
                    <Text style={[styles.clearButtonText, { color: theme.icon }]}>Clear</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {scannedCars.map((car, index) => (
                    <TouchableOpacity
                        key={`${car.vin}-${index}`}
                        style={[styles.carCard, { 
                            backgroundColor: theme.card, 
                            borderColor: theme.border 
                        }]}
                        onPress={() => router.push(`/(tabs)/history/result/${car.vin}`)}
                    >
                        <View style={styles.cardContent}>
                            {imageErrors[car.vin] || !car.imageUrl ? (
                                <View style={[styles.carImage, styles.placeholder, { backgroundColor: theme.border }]}>
                                    <Text style={[styles.placeholderText, { color: theme.icon }]}>Image</Text>
                                </View>
                            ) : (
                                <Image
                                    source={{ uri: car.imageUrl }}
                                    style={styles.carImage}
                                    resizeMode="cover"
                                    onError={() => handleImageError(car.vin)}
                                />
                            )}
                            
                            <View style={styles.carInfo}>
                                <Text style={[styles.carName, { color: theme.text }]} numberOfLines={1}>
                                    {car.year} {car.make} {car.model}
                                </Text>
                                <Text style={[styles.carTrim, { color: theme.icon }]} numberOfLines={1}>
                                    {car.trim}
                                </Text>
                                <Text style={[styles.carVin, { color: theme.icon }]} numberOfLines={1}>
                                    VIN: {car.vin}
                                </Text>
                                <Text style={[styles.carPrice, { color: theme.text }]}>
                                    {car.marketPrice}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.cardFooter}>
                            <View style={styles.specs}>
                                <View style={[styles.specPill, { borderColor: theme.border, backgroundColor: theme.background }]}>
                                    <Text style={[styles.specText, { color: theme.text }]}>{car.engine}</Text>
                                </View>
                                <View style={[styles.specPill, { borderColor: theme.border, backgroundColor: theme.background }]}>
                                    <Text style={[styles.specText, { color: theme.text }]}>{car.drivetrain}</Text>
                                </View>
                                <View style={[styles.specPill, { borderColor: theme.border, backgroundColor: theme.background }]}>
                                    <Text style={[styles.specText, { color: theme.text }]}>{car.mpg}</Text>
                                </View>
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}
                
                <View style={{ height: 20 }} />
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        flex: 1,
    },
    clearButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
    },
    clearButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    content: {
        padding: 20,
        paddingTop: 0,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
    },
    scanButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    scanButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    carCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
    },
    cardContent: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 12,
    },
    carImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    placeholder: {
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.06)',
    },
    placeholderText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    carInfo: {
        flex: 1,
        justifyContent: 'space-between',
    },
    carName: {
        fontSize: 18,
        fontWeight: '700',
    },
    carTrim: {
        fontSize: 14,
        fontWeight: '500',
    },
    carVin: {
        fontSize: 12,
        fontWeight: '500',
    },
    carPrice: {
        fontSize: 16,
        fontWeight: '700',
    },
    cardFooter: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.06)',
        paddingTop: 12,
    },
    specs: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    specPill: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
    },
    specText: {
        fontSize: 12,
        fontWeight: '600',
    },
});