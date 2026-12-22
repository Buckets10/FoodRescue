import * as SecureStore from 'expo-secure-store';

/** Penyimpanan terenkripsi hardware-backed (Keystore Android / Keychain iOS). */
const OPTIONS: SecureStore.SecureStoreOptions = {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
const nikKey = (verificationId: string) => `nik_${verificationId}`;

async function assertAvailable(): Promise<void> {
    if (!(await SecureStore.isAvailableAsync())) {
        throw new Error('Secure storage tidak tersedia di platform ini (gunakan Android/iOS).');
    }
}

export async function saveNik(verificationId: string, nik: string): Promise<void> {
    await assertAvailable();
    await SecureStore.setItemAsync(nikKey(verificationId), nik, OPTIONS);
}

export async function readNik(verificationId: string): Promise<string | null> {
    await assertAvailable();
    return SecureStore.getItemAsync(nikKey(verificationId), OPTIONS);
}

export async function deleteNik(verificationId: string): Promise<void> {
    await assertAvailable();
    await SecureStore.deleteItemAsync(nikKey(verificationId), OPTIONS);
}
