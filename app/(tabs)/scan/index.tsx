import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { Camera as CameraIcon, Type } from 'lucide-react-native';
import { saveScannedCar } from '@/services/scannedCarsStorage';
import { getCarDetails, isValidVin } from '@/services/vinService';
import { Camera, CameraView, BarcodeScanningResult } from 'expo-camera';

export default function ScanScreen() {
    const router = useRouter();
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];
    const isDark = actualTheme === 'dark';
    const onTint = isDark ? '#000' : '#fff';
    const [manualVin, setManualVin] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [scanned, setScanned] = useState(false);

    useEffect(() => {
        const getCameraPermissions = async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
        };

        getCameraPermissions();
    }, []);

    const handleBarCodeScanned = async ({ data }: BarcodeScanningResult) => {
        setScanned(true);
        setIsScanning(false);
        const vin = data.trim().toUpperCase();

        if (!isValidVin(vin)) {
            Alert.alert('Invalid VIN', 'Scanned code is not a valid VIN. Please try again.', [{ text: 'OK', onPress: () => setScanned(false) }]);
            return;
        }

        try {
            const carDetails = await getCarDetails(vin);
            const result = await saveScannedCar(carDetails);
            if (!result.inserted) {
                Alert.alert('Already Scanned', result.message ?? 'VIN was scanned previously.', [{ text: 'OK', onPress: () => setScanned(false) }]);
                return;
            }
            router.push(`/(tabs)/scan/result/${vin}`);
        } catch (error) {
            Alert.alert('Lookup Error', 'Failed to lookup VIN. Please try again.', [{ text: 'OK', onPress: () => setScanned(false) }]);
        }
    };

    const handleManualVin = async () => {
        const vin = manualVin.trim().toUpperCase();
        if (!vin) {
            Alert.alert('Invalid VIN', 'Please enter a VIN number.');
            return;
        }

        if (!isValidVin(vin)) {
            Alert.alert('Invalid VIN', 'VIN must be 17 characters and pass checksum validation.');
            return;
        }

        try {
            const carDetails = await getCarDetails(vin);
            const result = await saveScannedCar(carDetails);
            if (!result.inserted) {
                Alert.alert('Already Scanned', result.message ?? 'VIN was scanned previously.');
                return;
            }
            router.push(`/(tabs)/scan/result/${vin}`);
        } catch (error) {
            Alert.alert('Lookup Error', 'Failed to lookup VIN. Please try again.');
        }
    };

    if (isScanning) {
        if (hasPermission === null) {
            return <View />;
        }
        if (hasPermission === false) {
            return (
                <View style={styles.container}>
                    <Text style={{color: theme.text}}>No access to camera</Text>
                    <TouchableOpacity
                        style={[styles.manualButton, { backgroundColor: theme.tint, marginHorizontal: 24 }]}
                        onPress={() => setIsScanning(false)}
                    >
                        <Text style={[styles.manualButtonText, { color: onTint }]}>Back</Text>
                    </TouchableOpacity>
                </View>
            )
        }
        return (
            <View style={styles.cameraContainer}>
                <CameraView
                    onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                    barcodeScannerSettings={{
                        barcodeTypes: ['codabar', 'code39', 'code128'],
                    }}
                    style={StyleSheet.absoluteFillObject}
                />
                <TouchableOpacity style={styles.closeButton} onPress={() => { setIsScanning(false); setScanned(false); }}>
                    <Text style={styles.closeButtonText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.content}>
                <View style={styles.cameraSection}>
                    <TouchableOpacity
                        style={[styles.cameraButton, { 
                            backgroundColor: theme.card, 
                            borderColor: theme.border 
                        }]}
                        onPress={() => { setIsScanning(true); setScanned(false); }}
                    >
                        <View style={[styles.cameraIcon, { backgroundColor: theme.tint }]}>
                            <CameraIcon size={32} color={onTint} />
                        </View>
                        <Text style={[styles.cameraButtonText, { color: theme.text }]}>
                            Scan with Camera
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.separator}>
                    <View style={[styles.line, { backgroundColor: theme.border }]} />
                    <Text style={[styles.separatorText, { color: theme.icon }]}>OR</Text>
                    <View style={[styles.line, { backgroundColor: theme.border }]} />
                </View>

                <View style={styles.manualInputSection}>
                    <View style={[styles.inputContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={[styles.inputIcon, { backgroundColor: theme.tint }]}>
                            <Type size={24} color={onTint} />
                        </View>
                        <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="Enter VIN manually"
                            placeholderTextColor={theme.icon}
                            value={manualVin}
                            onChangeText={setManualVin}
                            autoCapitalize="characters"
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.manualButton, { backgroundColor: theme.tint }]}
                        onPress={handleManualVin}
                    >
                        <Text style={[styles.manualButtonText, { color: onTint }]}>Lookup VIN</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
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
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 16,
        marginTop: 8,
        textAlign: 'center',
    },
    cameraSection: {
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 24,
    },
    cameraContainer: {
        flex: 1,
        backgroundColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cameraButton: {
        width: '100%',
        paddingVertical: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 16,
    },
    cameraIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    cameraButtonText: {
        fontSize: 18,
        fontWeight: '600',
    },
    closeButton: {
        position: 'absolute',
        bottom: 50,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 30,
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    line: {
        flex: 1,
        height: 1,
    },
    separatorText: {
        marginHorizontal: 16,
        fontSize: 14,
        fontWeight: '600',
    },
    manualInputSection: {
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        paddingLeft: 12,
    },
    inputIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    input: {
        flex: 1,
        height: 60,
        fontSize: 16,
    },
    manualButton: {
        marginTop: 16,
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    manualButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
