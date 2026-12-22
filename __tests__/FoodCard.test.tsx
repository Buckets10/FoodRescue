import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { FoodCard } from '../src/components/FoodCard';
import { makeDummyFood } from '../src/data/dummyFood';

// Mock minimal: modul native Reanimated tidak ada di lingkungan Jest.
jest.mock('react-native-reanimated', () => ({
    __esModule: true,
    default: { createAnimatedComponent: (c: unknown) => c },
    useSharedValue: (v: number) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => true,
    withSpring: (v: number) => v,
}));

it('menampilkan jarak dan memanggil onClaim', async () => {
    const onClaim = jest.fn();
    await render(<FoodCard item={makeDummyFood()[0]} distanceKm={1.234} onClaim={onClaim} />);
    expect(screen.getByText(/1\.23 km/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button'));
    expect(onClaim).toHaveBeenCalledWith('1');
});
