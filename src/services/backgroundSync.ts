import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { WS_URL } from '../config/env';
import { makeDummyFood, makeIncomingFood } from '../data/dummyFood';
import { RealtimeEvent } from '../types';
import { applyRealtimeEvent, parseRealtimeEvent } from '../utils/realtimeEvent';
import { loadItemsCacheResult, saveItemsCache } from './offlineCache';

export const BACKGROUND_SYNC_TASK = 'foodrescue-background-sync';

function closeSocketSafely(socket: WebSocket | null) {
    if (!socket) return;
    socket.onmessage = null;
    socket.onerror = null;
    socket.onclose = null;
    try {
        socket.close();
    } catch {
        // Socket sudah tertutup oleh runtime.
    }
}

export function receiveRealtimeEvent(wsUrl: string, timeoutMs = 10_000): Promise<RealtimeEvent> {
    return new Promise((resolve, reject) => {
        let settled = false;
        let socket: WebSocket | null = null;

        const finish = (callback: () => void) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            closeSocketSafely(socket);
            callback();
        };

        const timer = setTimeout(() => {
            finish(() => reject(new Error(`Timeout menunggu event WebSocket (${timeoutMs} ms).`)));
        }, timeoutMs);

        try {
            socket = new WebSocket(wsUrl);
            socket.onmessage = (event) => {
                if (typeof event.data !== 'string') {
                    finish(() => reject(new Error('Event WebSocket bukan JSON teks.')));
                    return;
                }
                try {
                    const parsed = parseRealtimeEvent(JSON.parse(event.data));
                    if (!parsed) throw new Error('Format event WebSocket tidak dikenali.');
                    finish(() => resolve(parsed));
                } catch (error) {
                    finish(() => reject(error instanceof Error ? error : new Error('Event WebSocket tidak valid.')));
                }
            };
            socket.onerror = () => finish(() => reject(new Error('Koneksi WebSocket background gagal.')));
            socket.onclose = () => finish(() => reject(new Error('Koneksi WebSocket background tertutup sebelum event diterima.')));
        } catch (error) {
            finish(() => reject(error instanceof Error ? error : new Error('WebSocket background gagal dibuat.')));
        }
    });
}

export async function runBackgroundSync(): Promise<BackgroundTask.BackgroundTaskResult> {
    try {
        const cacheRes = await loadItemsCacheResult();
        // Jangan menimpa cache yang mungkin masih valid saat terjadi error baca/I/O sementara.
        if (!cacheRes.ok && cacheRes.reason === 'io_error') {
            console.error('Background sync dibatalkan karena I/O cache gagal:', cacheRes.message);
            return BackgroundTask.BackgroundTaskResult.Failed;
        }
        const current = cacheRes.ok && cacheRes.data && cacheRes.data.length
            ? cacheRes.data
            : makeDummyFood();
        const event = WS_URL
            ? await receiveRealtimeEvent(WS_URL)
            : { type: 'surplus/new', item: makeIncomingFood(Date.now()) } as const;
        await saveItemsCache(applyRealtimeEvent(current, event));
        return BackgroundTask.BackgroundTaskResult.Success;
    } catch (error) {
        console.error('Background sync gagal:', error);
        return BackgroundTask.BackgroundTaskResult.Failed;
    }
}

TaskManager.defineTask(BACKGROUND_SYNC_TASK, runBackgroundSync);

export async function registerBackgroundSync(): Promise<void> {
    const status = await BackgroundTask.getStatusAsync();
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (await TaskManager.isTaskRegisteredAsync(BACKGROUND_SYNC_TASK)) return;
    await BackgroundTask.registerTaskAsync(BACKGROUND_SYNC_TASK, { minimumInterval: 15 });
}
