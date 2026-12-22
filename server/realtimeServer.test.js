const { startRealtimeServer } = require('./realtimeServer');
const WebSocket = require('ws');

it('mengirim event surplus valid ke klien WebSocket', async () => {
    const server = startRealtimeServer({ port: 0, intervalMs: 60_000 });
    await new Promise((resolve) => server.wss.once('listening', resolve));
    const address = server.wss.address();
    const client = new WebSocket(`ws://127.0.0.1:${address.port}`);
    const event = await new Promise((resolve, reject) => {
        client.once('message', (payload) => {
            try {
                resolve(JSON.parse(payload.toString()));
            } catch (error) {
                reject(error);
            }
        });
        client.once('error', reject);
    });

    expect(event.type).toBe('surplus/new');
    expect(event.item.status).toBe('available');
    expect(event.item.location).toEqual(expect.objectContaining({
        latitude: expect.any(Number),
        longitude: expect.any(Number),
    }));

    client.close();
    await server.close();
});
