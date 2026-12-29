import React, { useCallback, useMemo, useState } from 'react';
import { COLORS } from '../config/theme';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedProgress } from '../components/AnimatedProgress';
import { PressableScale } from '../components/PressableScale';
import { SkeletonList } from '../components/Skeleton';
import { VerifyModal } from '../components/VerifyModal';
import { selectCouriers, selectHydrated, selectItems, useSurplusStore } from '../store/useSurplusStore';
import { CourierState, FoodItem } from '../types';
import { contentWidth } from '../utils/layout';

const PHASE_LABEL: Record<CourierState['phase'], string> = {
    to_donor: 'Kurir menuju donatur',
    to_recipient: 'Makanan diambil, menuju panti',
    arrived: 'Kurir tiba — verifikasi penerimaan',
};

const DeliveryRow = React.memo(function DeliveryRow({ item, courier, onVerify }: { item: FoodItem; courier?: CourierState; onVerify: (id: string) => void }) {
    const arrived = courier?.phase === 'arrived';
    const handleVerify = useCallback(() => onVerify(item.id), [onVerify, item.id]);
    return (
        <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{item.donorName}</Text>
            <Text style={styles.phase}>{courier ? PHASE_LABEL[courier.phase] : 'Menunggu kurir…'}</Text>
            <AnimatedProgress progress={courier?.progress ?? 0} />
            {arrived && (
                <PressableScale
                    style={styles.btn}
                    onPress={handleVerify}
                    accessibilityRole="button"
                    accessibilityLabel={`Verifikasi penerimaan ${item.name}`}
                    accessibilityHint="Membuka kamera dan formulir verifikasi KTP"
                >
                    <Text style={styles.btnText}>Verifikasi KTP penerima</Text>
                </PressableScale>
            )}
        </View>
    );
});

const deliveryKeyExtractor = (i: FoodItem) => i.id;

export default function CourierScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const hydrated = useSurplusStore(selectHydrated);
    const items = useSurplusStore(selectItems);
    const couriers = useSurplusStore(selectCouriers);
    const [verifyId, setVerifyId] = useState<string | null>(null);
    const active = useMemo(() => items.filter((i) => i.status === 'claimed' || i.status === 'picked_up'), [items]);
    const verifyItemName = useMemo(() => items.find((i) => i.id === verifyId)?.name, [items, verifyId]);
    const onVerify = useCallback((id: string) => setVerifyId(id), []);
    const closeModal = useCallback(() => setVerifyId(null), []);
    const renderItem = useCallback(
        ({ item }: { item: FoodItem }) => <DeliveryRow item={item} courier={couriers[item.id]} onVerify={onVerify} />,
        [couriers, onVerify]
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top + 16, width: contentWidth(width) }]}>
            <Text style={styles.title}>Pengiriman Aktif</Text>
            {!hydrated ? <SkeletonList /> : <FlatList
                data={active}
                keyExtractor={deliveryKeyExtractor}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={styles.empty}>Belum ada klaim. Klaim surplus dari tab Peta.</Text>}
                renderItem={renderItem}
            />}
            <VerifyModal itemId={verifyId} itemName={verifyItemName} onClose={closeModal} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.white, paddingHorizontal: 16, alignSelf: 'center' },
    title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
    listContent: { paddingBottom: 16 },
    empty: { color: '#777', textAlign: 'center', marginTop: 24 },
    card: { padding: 12, borderRadius: 10, backgroundColor: '#f5f9f5', marginBottom: 10 },
    name: { fontWeight: '700', fontSize: 15 },
    meta: { color: COLORS.textMuted },
    phase: { marginTop: 6, color: COLORS.warning, fontWeight: '600' },
    btn: { backgroundColor: COLORS.primary, padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10, minHeight: 44, justifyContent: 'center' },
    btnText: { color: COLORS.white, fontWeight: '700' },
});
