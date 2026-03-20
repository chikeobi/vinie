import { decodeVinSummary } from "./nhtsaApi";

const VIN_TRANSLITERATION: Record<string, number> = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
    J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
    S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
    "0": 0, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
};

const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

export const isValidVin = (rawVin: string): boolean => {
    const vin = rawVin.trim().toUpperCase();
    if (vin.length !== 17) return false;
    if (/[^A-HJ-NPR-Z0-9]/.test(vin)) return false; // no I, O, Q

    let sum = 0;
    for (let i = 0; i < vin.length; i++) {
        const value = VIN_TRANSLITERATION[vin[i]];
        if (value === undefined) return false;
        sum += value * VIN_WEIGHTS[i];
    }

    const computed = sum % 11;
    const expectedCheckDigit = vin[8];
    const computedCheckDigit = computed === 10 ? 'X' : String(computed);

    return expectedCheckDigit === computedCheckDigit;
};

export interface CarDetails {
    vin: string;
    year: number;
    make: string;
    model: string;
    trim: string;
    mileage?: string;
    engine: string;
    horsepower: string;
    torque: string;
    transmission: string;
    drivetrain: string;
    towingCapacity?: string;
    wheelSize: string;
    extColor: string;
    intColor: string;
    warranty: string;
    engineType: string;
    tankSize: string;
    fuelGrade: string;
    mpg: string;
    marketPrice: string;
    daysInStock: number;
    similarInStock: number;
    similarInArea: number;
    imageUrl: string;
}

export const getCarDetails = async (vin: string): Promise<CarDetails> => {
    const canonicalVin = vin.trim().toUpperCase();

    const summary = await decodeVinSummary(canonicalVin);

    // The NHTSA API provides basic details. We'll use those and fill the rest with placeholders.
    // In a real production app, you might use other APIs to enrich this data.
    return {
        vin: summary.vin,
        year: summary.year ?? 0,
        make: summary.make ?? 'N/A',
        model: summary.model ?? 'N/A',
        engine: summary.engine ?? 'N/A',
        drivetrain: summary.driveType ?? 'N/A',
        engineType: summary.fuelType ?? 'N/A',
        fuelGrade: summary.fuelType ?? 'N/A',
        
        // Placeholder data for fields not available from the basic NHTSA VIN decoding
        trim: 'N/A',
        mileage: 'N/A',
        horsepower: 'N/A',
        torque: 'N/A',
        transmission: 'N/A',
        towingCapacity: 'N/A',
        wheelSize: 'N/A',
        extColor: 'N/A',
        intColor: 'N/A',
        warranty: 'N/A',
        tankSize: 'N/A',
        mpg: 'N/A',
        marketPrice: 'N/A',
        daysInStock: 0,
        similarInStock: 0,
        similarInArea: 0,
        imageUrl: `https://via.placeholder.com/800x600.png?text=${summary.make ?? ''}+${summary.model ?? ''}`,
    };
};
