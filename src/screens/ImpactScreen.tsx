import React, { useMemo } from 'react';
import { COLORS } from '../config/theme';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SkeletonBlock } from '../components/Skeleton';
import { selectHydrated, selectItems, selectVerifications, useSurplusStore } from '../store/useSurplusStore';
import { computeImpact } from '../utils/impact';
import { contentWidth, getColumns } from '../utils/layout';

const Stat = React.memo(function Stat({ label, value, delay, basis }: { label: string; value: string; delay: number; basis: `${number}%` }) {
    const reduceMotion = useReducedMotion();
    return (
        <Animated.View
            entering={reduceMotion ? undefined : FadeInDown.delay(delay).duration(400)}
            style={[styles.card, { width: basis }]}
        >
            <Text style={styles.value} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
            <Text style={styles.label}>{label}</Text>
        </Animated.View>
    );
});

export default function ImpactScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions(); // berubah saat rotasi -> kolom ikut menyesuaikan
    const hydrated = useSurplusStore(selectHydrated);
    const items = useSurplusStore(selectItems);
    const verifications = useSurplusStore(selectVerifications);
    const s = useMemo(() => computeImpact(items), [items]);
    const basis: `${number}%` = getColumns(width) === 4 ? '23%' : '48%';
    const stats = useMemo(() => [
        ['Pengiriman terverifikasi', String(s.deliveredCount)],
        ['Porsi diselamatkan', String(s.portionsRescued)],
        ['Estimasi makanan (kg)', s.kgRescued.toFixed(1)],
        ['Estimasi emisi dihindari (kg CO₂e)', s.co2eAvoidedKg.toFixed(1)],
    ] as const, [s]);
    return (
        <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: 24, width: contentWidth(width) }]}
        >
            <Text style={styles.title}>Dampak Penyelamatan Makanan</Text>
            <View style={styles.grid}>
                {hydrated
                    ? stats.map(([label, value], i) => <Stat key={label} label={label} value={value} delay={i * 80} basis={basis} />)
                    : stats.map(([label]) => <View key={label} style={{ width: basis }}><SkeletonBlock height={72} /></View>)}
            </View>
            <Text style={styles.note}>Dalam perjalanan: {s.pendingPortions} porsi • Verifikasi tercatat: {verifications.length}</Text>
            <Text style={styles.note}>kg & CO₂e adalah estimasi dari faktor tetap (0,4 kg/porsi; 2,5 kg CO₂e/kg).</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, backgroundColor: COLORS.white },
    container: { flexGrow: 1, backgroundColor: COLORS.white, paddingHorizontal: 16, gap: 10, alignSelf: 'center' },
    title: { fontSize: 20, fontWeight: '700' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
    card: { backgroundColor: '#e8f5e9', borderRadius: 12, padding: 16 },
    value: { fontSize: 28, fontWeight: '800', color: '#1b5e20' },
    label: { color: '#37474f' },
    note: { color: '#666', fontSize: 12 },
});
