import React from 'react';
import { COLORS } from '../config/theme';
import { View, Text, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { FoodItem } from '../types';

interface Props {
    item: FoodItem;
    distanceKm: number | null;
    fromFallback?: boolean;
}

export const FoodMarker = React.memo(function FoodMarker({ item, distanceKm, fromFallback = false }: Props) {
    const dist = distanceKm === null ? '-' : `${distanceKm.toFixed(2)} km${fromFallback ? ' (dari panti)' : ''}`;
    return (
        <Marker
            coordinate={item.location}
            title={item.name}
            description={`${item.donorName} • ${dist}`}
            tracksViewChanges={false}
        >
            <View style={styles.pin}>
                <Text style={styles.emoji}>🍱</Text>
            </View>
        </Marker>
    );
});

const styles = StyleSheet.create({
    pin: { backgroundColor: COLORS.white, borderColor: COLORS.primary, borderWidth: 2, borderRadius: 20, padding: 6 },
    emoji: { fontSize: 20 },
});
