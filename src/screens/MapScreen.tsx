import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FoodMarker } from '../components/FoodMarker';
import { OfflineBanner } from '../components/OfflineBanner';
import { SurplusPanel } from '../components/SurplusPanel';
import { COLORS, DEFAULT_LOCATION } from '../config/theme';
import { CURRENT_RECIPIENT } from '../data/dummyFood';
import { useSurplusBoard } from '../hooks/useSurplusBoard';

const DEFAULT_REGION: Region = { ...DEFAULT_LOCATION, latitudeDelta: 0.08, longitudeDelta: 0.08 };

export default function MapScreen() {
    const b = useSurplusBoard();
    const { width, height } = useWindowDimensions();
    const landscape = width > height; // responsif terhadap rotasi layar
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <OfflineBanner status={b.connection} />
            <View style={[styles.body, landscape && styles.bodyLandscape]}>
                <MapView style={styles.map} initialRegion={DEFAULT_REGION} showsUserLocation>
                    <Marker coordinate={CURRENT_RECIPIENT.location} title={CURRENT_RECIPIENT.name} pinColor="#1565c0" />
                    {b.matches.map(({ item, distanceKm }) => (
                        <FoodMarker key={item.id} item={item} distanceKm={b.hasGps ? distanceKm : null} />
                    ))}
                    {Object.values(b.couriers).map((c) => (
                        <Marker key={`c-${c.itemId}`} coordinate={c.position} title="Kurir" tracksViewChanges={false}>
                            <View style={styles.courier} />
                        </Marker>
                    ))}
                </MapView>
                <SurplusPanel
                    style={landscape ? styles.panelLandscape : styles.panelPortrait}
                    matches={b.matches} hasGps={b.hasGps} best={b.best} hydrated={b.hydrated} error={b.error}
                    query={b.query} onQueryChange={b.setQuery}
                    isMoving={b.isMoving} onMovingChange={b.setIsMoving} onClaim={b.claim}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.white },
    body: { flex: 1 },
    bodyLandscape: { flexDirection: 'row' },
    map: { flex: 1 },
    panelPortrait: { maxHeight: '45%' },
    panelLandscape: { width: '45%' },
    courier: { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.warning, borderWidth: 3, borderColor: COLORS.white },
});
