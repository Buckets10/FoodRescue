import React, { useCallback, useEffect, useState } from 'react';
import { COLORS } from './src/config/theme';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { PressableScale } from './src/components/PressableScale';
import { useCourierDispatcher } from './src/hooks/useCourierDispatcher';
import { usePerformanceAudit } from './src/hooks/usePerformanceAudit';
import { useRealtimeSync } from './src/hooks/useRealtimeSync';
import CourierScreen from './src/screens/CourierScreen';
import DonateScreen from './src/screens/DonateScreen';
import ImpactScreen from './src/screens/ImpactScreen';
import MapScreen from './src/screens/MapScreen';

const TABS = [
    { key: 'map', label: 'Peta', icon: '🗺️', Screen: MapScreen },
    { key: 'donate', label: 'Donasi', icon: '🍱', Screen: DonateScreen },
    { key: 'courier', label: 'Kurir', icon: '🛵', Screen: CourierScreen },
    { key: 'impact', label: 'Dampak', icon: '🌱', Screen: ImpactScreen },
] as const;

function Root() {
    useRealtimeSync();
    useCourierDispatcher();
    usePerformanceAudit();
    const [index, setIndex] = useState(0);
    const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([0]));
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const reduceMotion = useReducedMotion();
    const tabWidth = width / TABS.length;
    const x = useSharedValue(0);
    useEffect(() => {
        const target = index * tabWidth;
        x.value = reduceMotion ? target : withSpring(target, { damping: 18, stiffness: 220 });
    }, [index, tabWidth, x, reduceMotion]);
    const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }], width: tabWidth }));

    const selectTab = useCallback((i: number) => {
        setIndex(i);
        setVisited((prev) => {
            if (prev.has(i)) return prev;
            const next = new Set(prev);
            next.add(i);
            return next;
        });
    }, []);

    return (
        <View style={styles.root}>
            <View style={styles.flex}>
                {TABS.map((t, i) => {
                    if (!visited.has(i)) return null;
                    const active = index === i;
                    const Screen = t.Screen;
                    return (
                        <View
                            key={t.key}
                            style={[styles.flex, !active && styles.hidden]}
                            accessibilityElementsHidden={!active}
                            importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
                        >
                            {t.key === 'map' ? <MapScreen active={active} /> : <Screen />}
                        </View>
                    );
                })}
            </View>
            <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
                <Animated.View style={[styles.indicator, indicator]} />
                {TABS.map((t, i) => (
                    <PressableScale key={t.key} style={styles.tab} scaleTo={0.9} onPress={() => selectTab(i)} accessibilityRole="tab" accessibilityState={{ selected: index === i }} accessibilityLabel={t.label}>
                        <Text style={styles.icon}>{t.icon}</Text>
                        <Text style={[styles.label, index === i && styles.active]}>{t.label}</Text>
                    </PressableScale>
                ))}
            </View>
        </View>
    );
}

export default function App() {
    return (
        <SafeAreaProvider>
            <StatusBar style="dark" />
            <ErrorBoundary><Root /></ErrorBoundary>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.white },
    flex: { flex: 1 },
    hidden: { display: 'none' },
    bar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e0e0e0', backgroundColor: COLORS.white },
    indicator: { position: 'absolute', top: 0, left: 0, height: 3, backgroundColor: COLORS.primary },
    tab: { flex: 1, alignItems: 'center', paddingTop: 8, minHeight: 48 },
    icon: { fontSize: 20 },
    label: { fontSize: 12, color: '#777' },
    active: { color: COLORS.primary, fontWeight: '700' },
});
