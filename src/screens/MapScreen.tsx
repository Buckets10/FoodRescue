import React, { useCallback, useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import MapView, { Circle, Marker, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FoodMarker } from '../components/FoodMarker';
import { OfflineBanner } from '../components/OfflineBanner';
import { SurplusPanel } from '../components/SurplusPanel';
import { COLORS, DEFAULT_LOCATION } from '../config/theme';
import { CURRENT_RECIPIENT } from '../data/dummyFood';
import { useSurplusBoard } from '../hooks/useSurplusBoard';
import { Coordinate } from '../types';
import { ARRIVAL_GEOFENCE_METERS } from '../utils/geofence';

const DEFAULT_REGION: Region = { ...DEFAULT_LOCATION, latitudeDelta: 0.08, longitudeDelta: 0.08 };

const CourierMarker = React.memo(function CourierMarker({ position }: { position: Coordinate }) {
    return (
        <Marker coordinate={position} title="Kurir" tracksViewChanges={false}>
            <View style={styles.courier} />
        </Marker>
    );
});

export default function MapScreen({ active = true }: { active?: boolean }) {
    const b = useSurplusBoard(active);
    const { width, height } = useWindowDimensions();
    const landscape = width > height; // responsif terhadap rotasi layar
    const insets = useSafeAreaInsets();
    const mapRef = useRef<MapView | null>(null);
    const hasCenteredRef = useRef(false);

    useEffect(() => {
        if (!b.position || hasCenteredRef.current) return;
        hasCenteredRef.current = true;
        mapRef.current?.animateToRegion(
            { ...b.position, latitudeDelta: 0.05, longitudeDelta: 0.05 },
            500
        );
    }, [b.position]);

    const centerOnOrigin = useCallback(() => {
        mapRef.current?.animateToRegion(
            { ...b.origin, latitudeDelta: 0.05, longitudeDelta: 0.05 },
            400
        );
    }, [b.origin]);

    return (
        <KeyboardAvoidingView
            style={[styles.container, { paddingTop: insets.top }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <OfflineBanner status={b.connection} />
            <View style={[styles.body, landscape && styles.bodyLandscape]}>
                <View style={styles.mapWrap}>
                    <MapView ref={mapRef} style={styles.map} initialRegion={DEFAULT_REGION} showsUserLocation>
                        {b.radiusKm !== null && (
                            <Circle
                                center={b.origin}
                                radius={b.radiusKm * 1000}
                                fillColor="rgba(46, 125, 50, 0.08)"
                                strokeColor="rgba(46, 125, 50, 0.55)"
                                strokeWidth={1.5}
                            />
                        )}
                        <Circle
                            center={CURRENT_RECIPIENT.location}
                            radius={ARRIVAL_GEOFENCE_METERS}
                            fillColor="rgba(21, 101, 192, 0.14)"
                            strokeColor="rgba(21, 101, 192, 0.7)"
                            strokeWidth={1.5}
                        />
                        <Marker coordinate={CURRENT_RECIPIENT.location} title={CURRENT_RECIPIENT.name} pinColor="#1565c0" />
                        {b.claimedItems.map((item) => (
                            <Circle
                                key={`gf-${item.id}`}
                                center={item.location}
                                radius={ARRIVAL_GEOFENCE_METERS}
                                fillColor="rgba(230, 81, 0, 0.14)"
                                strokeColor="rgba(230, 81, 0, 0.7)"
                                strokeWidth={1.5}
                            />
                        ))}
                        {b.matches.map(({ item, distanceKm }) => (
                            <FoodMarker key={item.id} item={item} distanceKm={distanceKm} fromFallback={!b.hasGps} />
                        ))}
                        {Object.values(b.couriers).map((c) => (
                            <CourierMarker key={`c-${c.itemId}`} position={c.position} />
                        ))}
                    </MapView>
                    <Pressable
                        style={styles.centerBtn}
                        onPress={centerOnOrigin}
                        accessibilityRole="button"
                        accessibilityLabel={b.hasGps ? 'Pusatkan peta ke lokasi saya' : 'Pusatkan peta ke lokasi panti'}
                    >
                        <Text style={styles.centerBtnText}>◎ Pusatkan</Text>
                    </Pressable>
                </View>
                <SurplusPanel
                    style={landscape ? styles.panelLandscape : styles.panelPortrait}
                    matches={b.matches} hasGps={b.hasGps} best={b.best} hydrated={b.hydrated}
                    error={b.error} permissionBlocked={b.permissionBlocked}
                    query={b.query} onQueryChange={b.setQuery}
                    isMoving={b.isMoving} onMovingChange={b.setIsMoving} onClaim={b.claim}
                    radiusKm={b.radiusKm} onRadiusChange={b.setRadiusKm} geofenceAlert={b.geofenceAlert}
                />
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.white },
    body: { flex: 1 },
    bodyLandscape: { flexDirection: 'row' },
    mapWrap: { flex: 1 },
    map: { flex: 1 },
    centerBtn: {
        position: 'absolute',
        right: 12,
        bottom: 12,
        backgroundColor: COLORS.white,
        borderColor: COLORS.primary,
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 8,
        minHeight: 40,
        justifyContent: 'center',
        elevation: 2,
    },
    centerBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
    panelPortrait: { maxHeight: '45%' },
    panelLandscape: { width: '45%' },
    courier: { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.warning, borderWidth: 3, borderColor: COLORS.white },
});
