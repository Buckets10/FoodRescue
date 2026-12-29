import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

/** Skeleton shimmer berjalan di UI thread (reanimated) -> tidak membebani JS thread. */
export const SkeletonBlock = React.memo(function SkeletonBlock({ height = 16, width = '100%' }: { height?: number; width?: number | `${number}%` }) {
    const opacity = useSharedValue(0.35);
    const reduceMotion = useReducedMotion();
    useEffect(() => {
        opacity.value = reduceMotion
            ? 0.6
            : withRepeat(withTiming(1, { duration: 800 }), -1, true);
        return () => cancelAnimation(opacity);
    }, [opacity, reduceMotion]);
    const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
    return <Animated.View style={[styles.block, { height, width }, style]} />;
});

export const SkeletonList = React.memo(function SkeletonList({ rows = 3 }: { rows?: number }) {
    return (
        <View accessibilityLabel="Memuat data" accessible>
            {Array.from({ length: rows }, (_, i) => (
                <View key={i} style={styles.row}>
                    <SkeletonBlock height={16} width="60%" />
                    <SkeletonBlock height={12} width="40%" />
                </View>
            ))}
        </View>
    );
});

const styles = StyleSheet.create({
    block: { backgroundColor: '#dcdcdc', borderRadius: 6, marginVertical: 3 },
    row: { paddingVertical: 10, gap: 4 },
});
