import React, { useCallback } from 'react';
import { COLORS } from '../config/theme';
import { FlatList, Linking, Pressable, StyleProp, StyleSheet, Switch, Text, View, ViewStyle } from 'react-native';
import Animated, { FadeInDown, LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { MatchResult } from '../utils/matching';
import { FoodCard } from './FoodCard';
import { SearchBox } from './SearchBox';
import { SkeletonList } from './Skeleton';

const matchKeyExtractor = (x: MatchResult) => x.item.id;

const RADIUS_OPTIONS: readonly { label: string; value: number | null }[] = [
    { label: '2 km', value: 2 },
    { label: '5 km', value: 5 },
    { label: 'Semua', value: null },
];

interface Props {
    style?: StyleProp<ViewStyle>;
    matches: MatchResult[];
    hasGps: boolean;
    best: string | null;
    hydrated: boolean;
    error: string | null;
    permissionBlocked?: boolean;
    query: string;
    onQueryChange: (q: string) => void;
    isMoving: boolean;
    onMovingChange: (v: boolean) => void;
    onClaim: (id: string) => void;
    radiusKm?: number | null;
    onRadiusChange?: (r: number | null) => void;
    geofenceAlert?: string | null;
}

export const SurplusPanel = React.memo(function SurplusPanel(p: Props) {
    const { best, hasGps, onClaim, onRadiusChange } = p;
    const reduceMotion = useReducedMotion();
    const renderItem = useCallback(({ item: x }: { item: MatchResult }) => (
        <Animated.View
            entering={reduceMotion ? undefined : FadeInDown.duration(300)}
            layout={reduceMotion ? undefined : LinearTransition}
        >
            {x.item.id === best && <Text style={styles.badge}>⭐ Rekomendasi terdekat{hasGps ? '' : ' (dari lokasi panti)'}</Text>}
            <FoodCard item={x.item} distanceKm={x.distanceKm} onClaim={onClaim} />
        </Animated.View>
    ), [best, hasGps, onClaim, reduceMotion]);

    return (
        <View style={[styles.panel, p.style]}>
            <View style={styles.row}>
                <Text style={styles.title}>Surplus terdekat</Text>
                <View style={styles.row}>
                    <Text>Mode bergerak </Text>
                    <Switch
                        value={p.isMoving}
                        onValueChange={p.onMovingChange}
                        accessibilityLabel="Mode bergerak"
                        accessibilityHint="Mengaktifkan pelacakan lokasi adaptif saat kurir bergerak"
                    />
                </View>
            </View>
            {onRadiusChange && (
                <View style={styles.radiusRow} accessibilityRole="radiogroup" accessibilityLabel="Radius geofence">
                    <Text style={styles.radiusLabel}>Geofence:</Text>
                    {RADIUS_OPTIONS.map((opt) => {
                        const selected = p.radiusKm === opt.value;
                        return (
                            <Pressable
                                key={opt.label}
                                style={[styles.chip, selected && styles.chipActive]}
                                onPress={() => onRadiusChange(opt.value)}
                                accessibilityRole="radio"
                                accessibilityState={{ selected }}
                                accessibilityLabel={`Radius ${opt.label}`}
                            >
                                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{opt.label}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            )}
            <SearchBox value={p.query} onChangeText={p.onQueryChange} />
            {p.geofenceAlert && (
                <Text style={styles.geofenceAlert} accessibilityRole="alert">
                    📍 {p.geofenceAlert}
                </Text>
            )}
            {p.error && <Text style={styles.error} accessibilityRole="alert">{p.error}</Text>}
            {p.permissionBlocked && (
                <Pressable
                    onPress={() => {
                        void Linking.openSettings().catch((e) => {
                            console.warn('Gagal membuka Pengaturan:', (e as Error).message);
                        });
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Buka Pengaturan untuk mengaktifkan izin lokasi"
                >
                    <Text style={styles.link}>Buka Pengaturan</Text>
                </Pressable>
            )}
            {!p.hydrated ? (
                <SkeletonList />
            ) : (
                <FlatList
                    data={p.matches}
                    keyExtractor={matchKeyExtractor}
                    keyboardShouldPersistTaps="handled"
                    ListEmptyComponent={
                        <Text style={styles.empty}>
                            {typeof p.radiusKm === 'number' && !p.query.trim()
                                ? `Belum ada surplus dalam radius ${p.radiusKm} km. Pilih "Semua" untuk memperluas area.`
                                : 'Belum ada surplus yang cocok.'}
                        </Text>
                    }
                    renderItem={renderItem}
                />
            )}
        </View>
    );
});

const styles = StyleSheet.create({
    panel: { padding: 12, backgroundColor: COLORS.white },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    radiusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 6 },
    radiusLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
    chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, minHeight: 32, justifyContent: 'center' },
    chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    chipText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
    chipTextActive: { color: COLORS.white },
    geofenceAlert: { color: COLORS.link, backgroundColor: '#e3f2fd', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, marginBottom: 6, fontSize: 12, fontWeight: '600' },
    title: { fontWeight: '700', fontSize: 16 },
    error: { color: COLORS.danger, marginVertical: 4 },
    link: { color: COLORS.link, fontWeight: '600', paddingVertical: 4, marginBottom: 4 },
    empty: { color: '#777', paddingVertical: 12, textAlign: 'center' },
    badge: { color: COLORS.primary, fontWeight: '700', marginTop: 6 },
});
