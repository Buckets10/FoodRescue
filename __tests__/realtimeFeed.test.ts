import { createSurplusFeed } from '../src/services/realtime';
import { ConnectionStatus, RealtimeEvent } from '../src/types';

const WebSocket = require('ws');

describe('createSurplusFeed', () => {
    it('menerima event valid dari server WebSocket nyata', async () => {
        const { startRealtimeServer } = require('../server/realtimeServer');
        const server = startRealtimeServer({ port: 0, host: '127.0.0.1', intervalMs: 60_000 });
        await new Promise<void>((resolve) => server.wss.once('listening', resolve));
        const address = server.wss.address();

        const previousWebSocket = globalThis.WebSocket;
        globalThis.WebSocket = WebSocket;
        const statuses: ConnectionStatus[] = [];
        const events: RealtimeEvent[] = [];
        const subscription = createSurplusFeed(
            (status) => statuses.push(status),
            { wsUrl: `ws://127.0.0.1:${address.port}` }
        ).subscribe((event) => events.push(event));

        await new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('Timeout menunggu event feed')), 5_000);
            const interval = setInterval(() => {
                if (events.length) {
                    clearTimeout(timeout);
                    clearInterval(interval);
                    resolve();
                }
            }, 10);
        });

        expect(events[0]).toEqual(expect.objectContaining({ type: 'surplus/new' }));
        expect(statuses).toContain('connecting');
        expect(statuses).toContain('online');

        subscription.unsubscribe();
        globalThis.WebSocket = previousWebSocket;
        await server.close();
    });
});
