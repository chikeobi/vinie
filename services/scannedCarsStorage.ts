import AsyncStorage from '@react-native-async-storage/async-storage';
import { CarDetails } from './vinService';

const STORAGE_KEY = '@scanned_cars';

const parseStored = (raw: string | null): CarDetails[] => {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.warn('Failed to parse scanned cars from storage', e);
        return [];
    }
};

const persist = async (cars: CarDetails[]) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cars));
    } catch (e) {
        console.warn('Failed to save scanned cars', e);
    }
};

export const getScannedCars = async (): Promise<CarDetails[]> => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return parseStored(stored);
};

export const saveScannedCar = async (car: CarDetails): Promise<{ inserted: boolean; message?: string }> => {
    const existing = await getScannedCars();
    const duplicate = existing.some(item => item.vin === car.vin);
    if (duplicate) {
        // Keep existing order; avoid spamming duplicates
        return { inserted: false, message: 'This VIN has already been scanned.' };
    }

    await persist([car, ...existing]);
    return { inserted: true, message: 'VIN scan saved.' };
};

export const removeScannedCar = async (vin: string): Promise<void> => {
    const existing = await getScannedCars();
    await persist(existing.filter(item => item.vin !== vin));
};

export const clearScannedCars = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (e) {
        console.warn('Failed to clear scanned cars', e);
    }
};

// Legacy support - keeping for backward compatibility
export type ScannedCar = {
    vin: string;
    year?: number;
    make?: string;
    model?: string;
    price?: string;
    mileage?: string;
    image?: string;
    scannedAt?: number;
};

export const upsertScannedCar = async (car: ScannedCar): Promise<void> => {
    const existing = await getScannedCars();
    const filtered = existing.filter(item => item.vin !== car.vin);
    const payload: ScannedCar = {
        ...car,
        scannedAt: car.scannedAt ?? Date.now(),
    };
    await persist([payload as any, ...filtered]);
};
