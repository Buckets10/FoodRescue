import React, { useCallback, useEffect, useState } from 'react';
import { COLORS } from '../config/theme';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Bar progres yang bergerak mulus di GPU (transform scaleX) antar update posisi kurir. */
export const AnimatedProgress = React.memo(function AnimatedProgress({ progress }: { progress: number }) {
    const safeProgress = clamp01(progress);
    const p = useSharedValue(safeProgress);
    const [trackWidth, setTrackWidth] = useState(0);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        p.value = reduceMotion ? safeProgress : withTiming(safeProgress, { duration: 900 });
    }, [safeProgress, p, reduceMotion]);

    const onLayout = useCallback((e: LayoutChangeEvent) => {
        const w = e.nativeEvent.layout.width;
        setTrackWidth((prev) => (prev === w ? prev : w));
    }, []);

    const fill = useAnimatedStyle(() => ({
        transform: [
            { translateX: -(trackWidth * (1 - p.value)) / 2 },
            { scaleX: p.value },
        ],
    }));

    return (
        <View
            accessible
            onLayout={onLayout}
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(safeProgress * 100) }}
        >
            <Animated.View style={[styles.fill, fill]} />
        </View>
    );
});

const styles = StyleSheet.create({
    track: { height: 8, backgroundColor: '#dde5dd', borderRadius: 4, marginTop: 6, overflow: 'hidden' },
    fill: { height: 8, width: '100%', backgroundColor: COLORS.primary },
});
