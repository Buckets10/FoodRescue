import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { PressableScale } from '../components/PressableScale';
import { COLORS, DEFAULT_LOCATION } from '../config/theme';
import { parseDonation } from '../utils/donation';
import { contentWidth } from '../utils/layout';
import { selectDispatch, useSurplusStore } from '../store/useSurplusStore';
import { Coordinate } from '../types';

/** Donatur (resto/hotel/toko) mendaftarkan surplus -> masuk inventaris via dispatch. */
export default function DonateScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const dispatch = useSurplusStore(selectDispatch);
    const mountedRef = useRef(true);
    const [pickedLocation, setPickedLocation] = useState<Coordinate | null>(null);
    const [locating, setLocating] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [permissionBlocked, setPermissionBlocked] = useState(false);
    const [name, setName] = useState('');
    const [donor, setDonor] = useState('');
    const [qty, setQty] = useState('');
    const [hours, setHours] = useState('4');
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

    useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
    }, []);

    // Izin & pengambilan lokasi hanya dipicu Just-In-Time saat donatur menekan tombol.
    const captureLocation = async () => {
        setLocating(true);
        setLocationError(null);
        setPermissionBlocked(false);
        try {
            const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
            if (!mountedRef.current) return;
            if (status !== 'granted') {
                setPermissionBlocked(!canAskAgain);
                setLocationError(
                    canAskAgain
                        ? 'Izin lokasi ditolak. Lokasi default Kota Malang akan digunakan.'
                        : 'Izin lokasi diblokir. Aktifkan di Pengaturan atau gunakan lokasi default.'
                );
                return;
            }
            if (!(await Location.hasServicesEnabledAsync())) {
                if (mountedRef.current) setLocationError('GPS nonaktif. Lokasi default Kota Malang akan digunakan.');
                return;
            }
            const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            if (mountedRef.current) {
                setPickedLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
            }
        } catch (e) {
            if (mountedRef.current) setLocationError(`Gagal membaca lokasi: ${(e as Error).message}`);
        } finally {
            if (mountedRef.current) setLocating(false);
        }
    };

    const openSettings = () => {
        void Linking.openSettings().catch((e) => {
            if (mountedRef.current) setLocationError(`Gagal membuka Pengaturan: ${(e as Error).message}`);
        });
    };

    const submit = () => {
        const form = parseDonation({ name, donor, qty, hours });
        if (!form.ok) return setMsg({ ok: false, text: form.error });
        dispatch({
            type: 'item/added',
            item: {
                id: `u${Date.now()}`, name: form.name, donorName: form.donorName, quantity: form.quantity,
                location: pickedLocation ?? DEFAULT_LOCATION,
                expiresAt: new Date(Date.now() + form.hours * 3600_000).toISOString(), status: 'available',
            },
        });
        setName(''); setDonor(''); setQty('');
        setMsg({ ok: true, text: 'Surplus berhasil didaftarkan.' });
    };

    return (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={[styles.form, { paddingTop: insets.top + 16, paddingBottom: 24, width: contentWidth(width) }]} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>Donasikan Surplus Makanan</Text>
                <TextInput style={styles.input} placeholder="Nama makanan (mis. Nasi Box)" value={name} onChangeText={setName} accessibilityLabel="Nama makanan" />
                <TextInput style={styles.input} placeholder="Nama donatur" value={donor} onChangeText={setDonor} accessibilityLabel="Nama donatur" />
                <TextInput style={styles.input} placeholder="Jumlah porsi" value={qty} onChangeText={setQty} keyboardType="number-pad" accessibilityLabel="Jumlah porsi" />
                <TextInput style={styles.input} placeholder="Layak konsumsi (jam)" value={hours} onChangeText={setHours} keyboardType="decimal-pad" accessibilityLabel="Layak konsumsi dalam jam" />
                <PressableScale
                    style={styles.btnAlt}
                    onPress={captureLocation}
                    disabled={locating}
                    accessibilityRole="button"
                    accessibilityLabel="Gunakan lokasi saat ini"
                    accessibilityHint="Meminta izin lokasi untuk menandai titik penjemputan surplus"
                    accessibilityState={{ disabled: locating, busy: locating }}
                >
                    {locating
                        ? <ActivityIndicator color={COLORS.primary} />
                        : <Text style={styles.btnAltText}>{pickedLocation ? 'Perbarui lokasi penjemputan (GPS aktif)' : 'Gunakan lokasi saat ini (opsional)'}</Text>}
                </PressableScale>
                <Text style={styles.locNote}>
                    {pickedLocation
                        ? `Koordinat: ${pickedLocation.latitude.toFixed(4)}, ${pickedLocation.longitude.toFixed(4)}`
                        : 'Tanpa GPS, titik penjemputan memakai lokasi default Kota Malang.'}
                </Text>
                {locationError && <Text style={styles.err} accessibilityRole="alert">{locationError}</Text>}
                {permissionBlocked && (
                    <Pressable
                        onPress={openSettings}
                        accessibilityRole="button"
                        accessibilityLabel="Buka Pengaturan untuk mengaktifkan izin lokasi"
                    >
                        <Text style={styles.link}>Buka Pengaturan</Text>
                    </Pressable>
                )}
                {msg && <Text style={msg.ok ? styles.ok : styles.err} accessibilityRole="alert">{msg.text}</Text>}
                <PressableScale
                    style={styles.btn}
                    onPress={submit}
                    accessibilityRole="button"
                    accessibilityLabel="Daftarkan surplus"
                    accessibilityHint="Mengirim formulir surplus makanan ke inventaris"
                >
                    <Text style={styles.btnText}>Daftarkan surplus</Text>
                </PressableScale>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, backgroundColor: COLORS.white },
    form: { padding: 16, gap: 10, alignSelf: 'center', flexGrow: 1 },
    title: { fontSize: 20, fontWeight: '700' },
    input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 10, minHeight: 44 },
    btnAlt: { borderWidth: 1, borderColor: COLORS.primary, padding: 12, borderRadius: 8, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
    btnAltText: { color: COLORS.primary, fontWeight: '600' },
    locNote: { fontSize: 12, color: COLORS.textMuted },
    btn: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 8, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
    btnText: { color: COLORS.white, fontWeight: '700' },
    ok: { color: COLORS.primary },
    err: { color: COLORS.danger },
    link: { color: COLORS.link, fontWeight: '600', paddingVertical: 4 },
});
