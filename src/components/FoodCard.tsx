import React, { useCallback } from 'react';
import { COLORS } from '../config/theme';
import { StyleSheet, Text, View } from 'react-native';
import { PressableScale } from './PressableScale';
import { FoodItem } from '../types';

interface Props {
    item: FoodItem;
    distanceKm: number | null;
    onClaim: (id: string) => void;
}

function hoursLeft(iso: string): string {
    const h = (new Date(iso).getTime() - Date.now()) / 3600_000;
    return !Number.isFinite(h) || h <= 0 ? 'kedaluwarsa' : `${h.toFixed(1)} jam lagi`;
}

export const FoodCard = React.memo(function FoodCard({ item, distanceKm, onClaim }: Props) {
    const handleClaim = useCallback(() => onClaim(item.id), [onClaim, item.id]);
    return (
        <View style={styles.card}>
            <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>
                    {item.donorName} • {distanceKm === null ? '-' : `${distanceKm.toFixed(2)} km`}
                </Text>
                <Text style={styles.meta}>Layak hingga {hoursLeft(item.expiresAt)}</Text>
            </View>
            <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`Klaim ${item.name}`}
                accessibilityHint="Mengubah status surplus menjadi diklaim oleh penerima"
                onPress={handleClaim}
                style={styles.btn}
            >
                <Text style={styles.btnText}>Klaim</Text>
            </PressableScale>
        </View>
    );
});

const styles = StyleSheet.create({
    card: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
    info: { flex: 1 },
    name: { fontWeight: '700', fontSize: 15 },
    meta: { color: COLORS.textMuted, marginTop: 2 },
    btn: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, minHeight: 44, justifyContent: 'center' },
    btnText: { color: COLORS.white, fontWeight: '700' },
});
