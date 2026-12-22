import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SurplusPanel } from '../src/components/SurplusPanel';
import { matchNearest } from '../src/utils/matching';
import { makeDummyFood } from '../src/data/dummyFood';

// Mock minimal: modul native Reanimated tidak ada di lingkungan Jest.
// Animated.View dipakai FlatList (CellRenderer) -> harus ada komponen asli agar children dirender.
jest.mock('react-native-reanimated', () => ({
    __esModule: true,
    default: Object.assign((c: unknown) => c, {
        createAnimatedComponent: (c: unknown) => c,
        View: require('react-native').View,
    }),
    View: require('react-native').View,
    useSharedValue: (v: number) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => true,
    withSpring: (v: number) => v,
    withTiming: (v: number) => v,
    withDelay: (_d: number, v: number) => v,
    withRepeat: (v: number) => v,
    cancelAnimation: () => {},
    FadeInDown: { duration: () => ({}) },
    FadeIn: { duration: () => ({}) },
    FadeOut: { duration: () => ({}) },
    LinearTransition: { duration: () => ({}) },
}));

const donorA = makeDummyFood()[0];
const donorB = makeDummyFood()[1];
const panti = { latitude: -7.9666, longitude: 112.6326 }; // CURRENT_RECIPIENT.location
const matches = matchNearest(panti, [donorA, donorB]);

const renderPanel = (overrides: Partial<Parameters<typeof SurplusPanel>[0]> = {}) =>
    render(
        <SurplusPanel
            matches={matches}
            hasGps={false}
            best={matches[0].item.id}
            hydrated={true}
            error={null}
            query=""
            onQueryChange={() => {}}
            isMoving={false}
            onMovingChange={() => {}}
            onClaim={() => {}}
            {...overrides}
        />
    );

it('menampilkan daftar surplus terurut terdekat + badge rekomendasi', async () => {
    await renderPanel();
    expect(screen.getByText(/Rekomendasi terdekat \(dari lokasi panti\)/)).toBeTruthy();
    expect(screen.getByText(donorA.name)).toBeTruthy();
    expect(screen.getByText(donorB.name)).toBeTruthy();
});

it('tanpa GPS, badge menjelaskan sumber titik asal (lokasi panti)', async () => {
    await renderPanel({ hasGps: false });
    expect(screen.getByText(/\(dari lokasi panti\)/)).toBeTruthy();
});

it('menampilkan pesan error ketika ada', async () => {
    await renderPanel({ error: 'Lokasi tidak tersedia' });
    expect(screen.getByText('Lokasi tidak tersedia')).toBeTruthy();
});

it('hydrated=false -> menampilkan skeleton, bukan daftar', async () => {
    await renderPanel({ hydrated: false });
    expect(screen.queryByText(donorA.name)).toBeNull();
});

it('daftar kosong -> pesan kosong, bukan crash', async () => {
    await renderPanel({ matches: [], best: null });
    expect(screen.getByText('Belum ada surplus yang cocok.')).toBeTruthy();
});

it('meneruskan onQueryChange ke SearchBox', async () => {
    const onQueryChange = jest.fn();
    await renderPanel({ onQueryChange });
    fireEvent.changeText(screen.getByPlaceholderText(/ari/i), 'roti');
    expect(onQueryChange).toHaveBeenCalledWith('roti');
});

it('meneruskan onClaim dari FoodCard item teratas', async () => {
    const onClaim = jest.fn();
    await renderPanel({ onClaim });
    const buttons = screen.getAllByRole('button');
    await fireEvent.press(buttons[0]); // tombol klaim pada kartu pertama (terdekat)
    expect(onClaim).toHaveBeenCalledWith(matches[0].item.id);
});
