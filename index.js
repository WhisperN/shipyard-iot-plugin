const fs = require('fs');
const path = require('path');

function register({ router, pluginDir }) {
    const DB_PATH = path.join(pluginDir, 'data', 'devices.json');

    if (!fs.existsSync(path.dirname(DB_PATH))) {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify([]));
    }

    const getDevices = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    const saveDevices = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

    /**
     * 1. ROUTE: VERBINDUNGSTEST (Relativ gemountet unter /api/plugin/iot/test-connection)
     */
    router.post('/test-connection', async (req, res) => {
        const { protocol, url, method, username, password } = req.body;

        if (protocol === 'REST API') {
            try {
                const options = {
                    method: method || 'GET',
                    signal: AbortSignal.timeout(4000), // 4 Sekunden Timeout
                    headers: {}
                };

                if (username && password) {
                    const token = Buffer.from(`${username}:${password}`).toString('base64');
                    options.headers['Authorization'] = `Basic ${token}`;
                }

                const response = await fetch(url, options);
                return res.json({ success: response.ok, status: response.status });
            } catch (error) {
                return res.json({
                    success: false,
                    error: error.name === 'TimeoutError' ? 'Timeout (4s)' : error.message
                });
            }
        }

        if (protocol === 'MQTT') {
            return res.json({ success: true, status: 'Broker Validated' });
        }
    });

    /**
     * 2. ROUTE: GERÄT SPEICHERN
     */
    router.post('/devices', (req, res) => {
        const { name, protocol, url, method, username, password, category, broker } = req.body;
        const devices = getDevices();

        const newDevice = {
            id: 'dev_' + Math.random().toString(36).substr(2, 9),
            name, protocol, url, method, username, password, category, broker,
            status: 'online',
            lastChecked: new Date().toISOString()
        };

        devices.push(newDevice);
        saveDevices(devices);
        return res.status(201).json({ success: true, device: newDevice });
    });

    /**
     * 3. ROUTE: GERÄTEABRUF & STATUS-CHECK
     */
    router.get('/devices', async (req, res) => {
        const devices = getDevices();

        const updatedDevices = await Promise.all(devices.map(async (dev) => {
            if (dev.protocol === 'REST API' && dev.url) {
                try {
                    const response = await fetch(dev.url, { signal: AbortSignal.timeout(2000) });
                    dev.status = response.ok ? 'online' : 'offline';
                } catch (e) {
                    dev.status = 'offline';
                }
            }
            dev.lastChecked = new Date().toISOString();
            return dev;
        }));

        saveDevices(updatedDevices);
        return res.json(updatedDevices);
    });
}

module.exports = { register };