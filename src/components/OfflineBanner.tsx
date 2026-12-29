import React from 'react';
import { COLORS } from '../config/theme';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInUp, FadeOutUp, useReducedMotion } from 'react-native-reanimated';
import { ConnectionStatus } from '../types';

export const OfflineBanner = React.memo(function OfflineBanner({ status }: { status: ConnectionStatus }) {
    const reduceMotion = useReducedMotion();
    if (status === 'online') return null;
    const offline = status === 'offline';
    return (
        <Animated.View
            entering={reduceMotion ? undefined : FadeInUp.duration(250)}
            exiting={reduceMotion ? undefined : FadeOutUp.duration(200)}
            style={[styles.bar, offline ? styles.off : styles.conn]}
            accessibilityRole="alert"
        >
            <Text style={styles.text}>
                {offline ? 'Offline — menampilkan data tersimpan. Update real-time dijeda.' : 'Menghubungkan ke server…'}
            </Text>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    bar: { paddingVertical: 6, paddingHorizontal: 12 },
    off: { backgroundColor: COLORS.danger },
    conn: { backgroundColor: '#f9a825' },
    text: { color: COLORS.white, fontWeight: '600', textAlign: 'center' },
});
