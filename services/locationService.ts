import * as Location from 'expo-location';

export const getCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
        throw new Error('Permission to access location was denied');
    }

    const location = await Location.getCurrentPositionAsync({});
    return location;
};

export const getCityFromCoords = async (latitude: number, longitude: number) => {
    const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
    return address?.city || 'Unknown Location';
};
