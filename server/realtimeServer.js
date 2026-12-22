const { WebSocketServer } = require('ws');

const FOOD_POOL = [
    { name: 'Soto Ayam 12 porsi', donorName: 'Warung Soto Pak Min', latitude: -7.9700, longitude: 112.6400 },
    { name: 'Kue Basah 30 pcs', donorName: 'Toko Kue Lestari', latitude: -7.9610, longitude: 112.6280 },
    { name: 'Sayur Segar 8 kg', donorName: 'Pasar Besar Malang', latitude: -7.9810, longitude: 112.6280 },
];

function makeSurplusEvent(sequence = 0) {
    const food = FOOD_POOL[sequence % FOOD_POOL.length];
    return {
        type: 'surplus/new',
        item: {
            id: `server-${Date.now()}-${sequence}`,
            name: food.name,
            quantity: 8 + (sequence % 5) * 4,
            donorName: food.donorName,
            location: { latitude: food.latitude, longitude: food.longitude },
            expiresAt: new Date(Date.now() + 6 * 3600_000).toISOString(),
            status: 'available',
        },
    };
}

function startRealtimeServer({ port = 8080, host = '0.0.0.0', intervalMs = 10_000 } = {}) {
    let sequence = 0;
    const wss = new WebSocketServer({ port, host });

    const broadcast = () => {
        const payload = JSON.stringify(makeSurplusEvent(sequence++));
        for (const client of wss.clients) {
            if (client.readyState === client.OPEN) client.send(payload);
        }
    };

    wss.on('connection', (socket) => {
        socket.send(JSON.stringify(makeSurplusEvent(sequence++)));
    });

    const timer = setInterval(broadcast, intervalMs);
    timer.unref();

    return {
        wss,
        close: () => new Promise((resolve, reject) => {
            clearInterval(timer);
            wss.close((error) => error ? reject(error) : resolve());
        }),
    };
}

if (require.main === module) {
    const port = Number(process.env.PORT || 8080);
    const host = process.env.HOST || '0.0.0.0';
    const intervalMs = Number(process.env.REALTIME_INTERVAL_MS || 10_000);
    const server = startRealtimeServer({ port, host, intervalMs });
    server.wss.on('listening', () => {
        console.log(`FoodRescue WebSocket server berjalan pada ${host}:${port}`);
        console.log(`Gunakan IP LAN komputer: ws://<IP-LAN>:${port}`);
    });
}

module.exports = { makeSurplusEvent, startRealtimeServer };
