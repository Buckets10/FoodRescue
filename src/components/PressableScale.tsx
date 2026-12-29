import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style'> {
    style?: StyleProp<ViewStyle>;
    scaleTo?: number;
}

/**
 * Micro-interaction: tombol mengecil dengan spring saat ditekan.
 * Berjalan di UI thread (tidak lewat JS bridge) dan menghormati pengaturan "reduce motion".
 */
export const PressableScale = React.memo(function PressableScale({ style, scaleTo = 0.95, onPressIn, onPressOut, ...rest }: Props) {
    const scale = useSharedValue(1);
    const reduce = useReducedMotion();
    const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    return (
        <AnimatedPressable
            {...rest}
            style={[style, anim]}
            onPressIn={(e) => { if (!reduce) scale.value = withSpring(scaleTo, { damping: 15, stiffness: 300 }); onPressIn?.(e); }}
            onPressOut={(e) => { scale.value = reduce ? 1 : withSpring(1, { damping: 15, stiffness: 300 }); onPressOut?.(e); }}
        />
    );
});
