import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';

interface ButtonProps {
    title: string;
    onPress: () => void;
    loading?: boolean;
    variant?: 'primary' | 'secondary' | 'outline';
}

export default function Button({ title, onPress, loading, variant = 'primary' }: ButtonProps) {
    const { actualTheme } = useTheme();
    const theme = Colors[actualTheme];
    const isDark = actualTheme === 'dark';

    const getBackgroundColor = () => {
        if (variant === 'primary') return theme.tint;
        if (variant === 'secondary') return theme.card;
        return 'transparent';
    };

    const getTextColor = () => {
        if (variant === 'primary') return isDark ? '#000' : '#fff';
        if (variant === 'outline') return theme.text;
        return theme.text;
    };

    const getBorderColor = () => {
        if (variant === 'outline') return isDark ? '#38383A' : '#D1D1D6';
        return 'transparent';
    };

    return (
        <TouchableOpacity
            style={[
                styles.button,
                {
                    backgroundColor: getBackgroundColor(),
                    borderColor: getBorderColor(),
                    borderWidth: variant === 'outline' ? 1 : 0,
                },
            ]}
            onPress={() => {
                console.log('Button touched!');
                onPress();
            }}
            disabled={loading}>
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <Text style={[styles.text, { color: getTextColor() }]}>
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        minHeight: 48,
        alignSelf: 'stretch',
    },
    text: {
        fontSize: 15,
        fontWeight: '600',
    },
});
