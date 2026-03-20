import { isValidVin, getCarDetails } from '@/services/vinService';

describe('vinService', () => {
    it('validates correct VIN strings', () => {
        expect(isValidVin('1HGCM82633A004352')).toBe(true);
        expect(isValidVin('1FMZU73K94UA10081')).toBe(true);
    });

    it('rejects invalid VIN strings', () => {
        expect(isValidVin('INVALIDVIN123456')).toBe(false);
        expect(isValidVin('1HGCM82633A00435X')).toBe(false);
        expect(isValidVin('')).toBe(false);
        expect(isValidVin('1HGCM82633A00435')).toBe(false);
    });

    it('throws for invalid VIN in getCarDetails', async () => {
        await expect(getCarDetails('INVALIDVIN123456')).rejects.toThrow('Invalid VIN');
    });
});
