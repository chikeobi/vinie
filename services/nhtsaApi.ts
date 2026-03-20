const BASE_URL = 'https://vpic.nhtsa.dot.gov/api/vehicles';

export type NhtsaVariable = {
    Variable: string;
    VariableId: number;
    Value: string | null;
};

export type DecodedVinSummary = {
    vin: string;
    make?: string;
    model?: string;
    year?: number;
    bodyClass?: string;
    driveType?: string;
    engine?: string;
    fuelType?: string;
};

const variableMap: Record<string, keyof DecodedVinSummary | 'engineParts'> = {
    Make: 'make',
    Model: 'model',
    ModelYear: 'year',
    BodyClass: 'bodyClass',
    'Drive Type': 'driveType',
    FuelTypePrimary: 'fuelType',
    FuelTypeSecondary: 'fuelType',
    'Engine Model': 'engineParts',
    'Engine Manufacturer': 'engineParts',
    'Engine Displacement (L)': 'engineParts',
    'Engine Number of Cylinders': 'engineParts',
};

const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 400;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function decodeVinRaw(vin: string, modelYear?: number): Promise<NhtsaVariable[]> {
    const url = `${BASE_URL}/DecodeVin/${encodeURIComponent(vin)}?format=json${modelYear ? `&modelyear=${modelYear}` : ''}`;

    let attempt = 0;
    while (attempt < MAX_RETRY_ATTEMPTS) {
        try {
            const resp = await fetch(url);
            if (!resp.ok) {
                throw new Error(`NHTSA decode failed with status ${resp.status}`);
            }
            const json = await resp.json();
            return Array.isArray(json?.Results) ? json.Results as NhtsaVariable[] : [];
        } catch (error) {
            attempt += 1;
            if (attempt >= MAX_RETRY_ATTEMPTS) {
                throw error;
            }
            await sleep(RETRY_DELAY_MS * attempt);
        }
    }

    throw new Error('NHTSA decode failed after retries');
}

export async function decodeVinSummary(vin: string, modelYear?: number): Promise<DecodedVinSummary> {
    const results = await decodeVinRaw(vin, modelYear);
    const summary: DecodedVinSummary = { vin };
    const engineParts: string[] = [];

    results.forEach(item => {
        const key = variableMap[item.Variable];
        if (!key) return;
        const value = item.Value ?? undefined;
        if (!value) return;

        if (key === 'engineParts') {
            engineParts.push(value);
            return;
        }

        if (key === 'year') {
            const parsed = parseInt(value, 10);
            if (!Number.isNaN(parsed)) summary.year = parsed;
            return;
        }

        summary[key] = value as any;
    });

    if (engineParts.length) {
        summary.engine = engineParts.join(' • ');
    }

    return summary;
}
