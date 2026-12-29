import React from 'react';
import { COLORS } from '../config/theme';
import { StyleSheet, Text, View } from 'react-native';
import { OfflineBanner } from '../components/OfflineBanner';
import { SurplusPanel } from '../components/SurplusPanel';
import { useSurplusBoard } from '../hooks/useSurplusBoard';

/** Fallback web: react-native-maps tidak mendukung web, daftar tetap berfungsi. */
export default function MapScreen({ active = true }: { active?: boolean }) {
    const b = useSurplusBoard(active);
    return (
        <View style={styles.container}>
            <OfflineBanner status={b.connection} />
            <View style={styles.mapFallback}>
                <Text style={styles.mapTitle}>Peta belum tersedia di web</Text>
                <Text style={styles.mapDescription}>Gunakan Android atau iOS untuk melihat peta dan penanda lokasi.</Text>
            </View>
            <SurplusPanel
                style={styles.panel}
                matches={b.matches} hasGps={b.hasGps} best={b.best} hydrated={b.hydrated}
                error={b.error} permissionBlocked={b.permissionBlocked}
                query={b.query} onQueryChange={b.setQuery}
                isMoving={b.isMoving} onMovingChange={b.setIsMoving} onClaim={b.claim}
                radiusKm={b.radiusKm} onRadiusChange={b.setRadiusKm} geofenceAlert={b.geofenceAlert}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, minHeight: 600, backgroundColor: '#f5f5f5' },
    mapFallback: { flex: 1, minHeight: 200, alignItems: 'center', justifyContent: 'center', backgroundColor: '#dfeadf', padding: 24 },
    mapTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
    mapDescription: { color: COLORS.textMuted, textAlign: 'center' },
    panel: { maxHeight: '50%' },
});
