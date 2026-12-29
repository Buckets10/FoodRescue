import React, { useEffect } from 'react';
import { COLORS } from '../config/theme';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

/** Bar progres yang bergerak mulus (UI thread) antar update posisi kurir. */
export const AnimatedProgress = React.memo(function AnimatedProgress({ progress }: { progress: number }) {
    const p = useSharedValue(progress);
    const reduceMotion = useReducedMotion();
    useEffect(() => {
        p.value = reduceMotion ? progress : withTiming(progress, { duration: 900 });
    }, [progress, p, reduceMotion]);
    const fill = useAnimatedStyle(() => ({ width: `${Math.round(p.value * 100)}%` }));
    return (
        <View accessible style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
            <Animated.View style={[styles.fill, fill]} />
        </View>
    );
});

const styles = StyleSheet.create({
    track: { height: 8, backgroundColor: '#dde5dd', borderRadius: 4, marginTop: 6, overflow: 'hidden' },
    fill: { height: 8, backgroundColor: COLORS.primary },
});
