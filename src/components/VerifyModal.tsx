import React, { useCallback, useEffect, useRef, useState } from 'react';
import { COLORS } from '../config/theme';
import { ActivityIndicator, Image, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { saveIdPhoto } from '../services/documentVault';
import { deleteNik, saveNik } from '../services/secureStorage';
import { selectDispatch, useSurplusStore } from '../store/useSurplusStore';
import { contentWidth } from '../utils/layout';
import { isValidNik, maskNik } from '../utils/nik';

interface Props { itemId: string | null; itemName?: string; onClose: () => void }

/**
 * Verifikasi penerimaan: foto kartu identitas (kamera, izin JIT) + NIK.
 * - Foto  -> documentDirectory/vault (sandbox / scoped storage)
 * - NIK   -> expo-secure-store (terenkripsi); state hanya memegang NIK tersamar.
 * Catatan: belum ada OCR otomatis; NIK diketik petugas dan divalidasi formatnya.
 */
export function VerifyModal({ itemId, itemName, onClose }: Props) {
    return (
        <Modal visible={itemId !== null} animationType="slide" onRequestClose={onClose}>
            {itemId !== null && (
                <VerifyModalContent key={itemId} itemId={itemId} itemName={itemName} onClose={onClose} />
            )}
        </Modal>
    );
}

function VerifyModalContent({ itemId, itemName, onClose }: { itemId: string; itemName?: string; onClose: () => void }) {
    const dispatch = useSurplusStore(selectDispatch);
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const [permission, requestPermission] = useCameraPermissions();
    const [cameraRef, setCameraRef] = useState<CameraView | null>(null);
    const [cameraOpen, setCameraOpen] = useState(false);
    const [photoUri, setPhotoUri] = useState<string | null>(null);
    const [nik, setNik] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [permissionBlocked, setPermissionBlocked] = useState(false);
    const [busy, setBusy] = useState(false);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
    }, []);

    const close = useCallback(() => {
        onClose();
    }, [onClose]);

    const openCamera = async () => {
        setError(null);
        setPermissionBlocked(false);
        const res = permission?.granted ? permission : await requestPermission(); // Just-In-Time
        if (!mountedRef.current) return;
        if (!res.granted) {
            setPermissionBlocked(!res.canAskAgain);
            setError(res.canAskAgain ? 'Izin kamera diperlukan untuk memindai kartu identitas.' : 'Izin kamera diblokir. Aktifkan di Pengaturan.');
            return;
        }
        setCameraOpen(true);
    };

    const capture = async () => {
        if (!cameraRef) {
            setError('Kamera belum siap. Tunggu sebentar lalu coba lagi.');
            return;
        }
        try {
            const pic = await cameraRef.takePictureAsync({ quality: 0.7 });
            if (mountedRef.current && pic) {
                setPhotoUri(pic.uri);
                setCameraOpen(false);
            }
        } catch (e) {
            if (mountedRef.current) setError(`Gagal mengambil foto: ${(e as Error).message}`);
        }
    };

    const submit = async () => {
        if (!photoUri) return;
        if (!isValidNik(nik)) { setError('NIK harus 16 digit dengan format tanggal lahir valid.'); return; }
        setBusy(true); setError(null);
        const id = `v${Date.now()}`;
        let nikSaved = false;
        try {
            await saveNik(id, nik);
            nikSaved = true;
            const stored = await saveIdPhoto(photoUri, id);
            dispatch({ type: 'delivery/verified', verification: { id, itemId, maskedNik: maskNik(nik), photoUri: stored, verifiedAt: new Date().toISOString() } });
            if (mountedRef.current) close();
        } catch (e) {
            let rollbackError = '';
            if (nikSaved) {
                try {
                    await deleteNik(id);
                } catch (rollback) {
                    rollbackError = ` Rollback NIK gagal: ${(rollback as Error).message}`;
                }
            }
            if (mountedRef.current) {
                setError(`Verifikasi gagal: ${(e as Error).message}.${rollbackError}`);
                setBusy(false);
            }
        }
    };

    return (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            {cameraOpen ? (
                <View style={styles.flex}>
                    <CameraView ref={setCameraRef} style={styles.flex} facing="back" />
                    <Pressable
                        style={[styles.cameraClose, { top: insets.top + 16 }]}
                        onPress={() => setCameraOpen(false)}
                        accessibilityRole="button"
                        accessibilityLabel="Tutup kamera"
                    >
                        <Text style={styles.cameraCloseText}>Batal</Text>
                    </Pressable>
                    <Pressable style={[styles.shutter, { bottom: insets.bottom + 24 }]} onPress={capture} accessibilityRole="button" accessibilityLabel="Ambil foto" />
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={[
                        styles.form,
                        {
                            paddingTop: insets.top + 20,
                            paddingBottom: insets.bottom + 20,
                            width: contentWidth(width),
                            alignSelf: 'center',
                        },
                    ]}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.title}>Verifikasi Penerimaan</Text>
                    <Text style={styles.sub}>{itemName}</Text>
                    {photoUri ? <Image source={{ uri: photoUri }} style={styles.preview} accessibilityLabel="Foto kartu identitas" /> : null}
                    <Pressable
                        style={styles.btnAlt}
                        onPress={openCamera}
                        accessibilityRole="button"
                        accessibilityHint="Membuka kamera untuk mengambil foto kartu identitas"
                    >
                        <Text style={styles.btnAltText}>{photoUri ? 'Foto ulang kartu identitas' : 'Pindai kartu identitas (KTP)'}</Text>
                    </Pressable>
                    <Text style={styles.label}>NIK penerima</Text>
                    <TextInput style={styles.input} value={nik} onChangeText={setNik} keyboardType="number-pad" maxLength={16} placeholder="16 digit NIK" accessibilityLabel="NIK penerima" />
                    {error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
                    {permissionBlocked && (
                        <Pressable
                            onPress={() => {
                                void Linking.openSettings().catch((e) => {
                                    if (mountedRef.current) setError(`Gagal membuka Pengaturan: ${(e as Error).message}`);
                                });
                            }}
                            accessibilityRole="button"
                            accessibilityLabel="Buka Pengaturan untuk mengaktifkan izin kamera"
                        >
                            <Text style={styles.link}>Buka Pengaturan</Text>
                        </Pressable>
                    )}
                    <Pressable
                        style={[styles.btn, (!photoUri || busy) && styles.disabled]}
                        disabled={!photoUri || busy}
                        onPress={submit}
                        accessibilityRole="button"
                        accessibilityLabel="Konfirmasi penerimaan"
                        accessibilityState={{ disabled: !photoUri || busy, busy }}
                    >
                        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Konfirmasi penerimaan</Text>}
                    </Pressable>
                    <Pressable
                        onPress={close}
                        style={styles.cancel}
                        accessibilityRole="button"
                        accessibilityLabel="Batal verifikasi penerimaan"
                    >
                        <Text style={styles.link}>Batal</Text>
                    </Pressable>
                </ScrollView>
            )}
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, backgroundColor: COLORS.white },
    form: { padding: 20, gap: 10 },
    title: { fontSize: 20, fontWeight: '700' },
    sub: { color: COLORS.textMuted },
    label: { fontWeight: '600', marginTop: 8 },
    input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 10, minHeight: 44 },
    preview: { width: '100%', height: 180, borderRadius: 8, backgroundColor: '#eee' },
    btn: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 8, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
    btnText: { color: COLORS.white, fontWeight: '700' },
    btnAlt: { borderWidth: 1, borderColor: COLORS.primary, padding: 12, borderRadius: 8, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
    btnAltText: { color: COLORS.primary, fontWeight: '700' },
    disabled: { opacity: 0.4 },
    error: { color: COLORS.danger },
    link: { color: COLORS.link, fontWeight: '600' },
    cancel: { alignItems: 'center', padding: 8 },
    cameraClose: {
        position: 'absolute',
        left: 16,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        minHeight: 44,
        justifyContent: 'center',
    },
    cameraCloseText: { color: COLORS.white, fontWeight: '700' },
    shutter: { position: 'absolute', alignSelf: 'center', width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.white, borderWidth: 5, borderColor: COLORS.primary },
});
