import { ensureStyles, loadFontAwesome } from "./src/styles.js";

let _container = null;
let _wsUnsub   = null;

let stateData = {
    devices: []
};

export async function mount(container, { api, pluginApi, showToast, onWsMessage }) {
    ensureStyles();
    loadFontAwesome();
    _container = container;

    container.innerHTML = `
    <div class="page-header container">
      <div class="flex flex-col h-screen bg-gray-950 text-gray-100 font-sans">
        <header class="flex items-center gap-6 px-8 py-4 bg-gray-900 border-b border-gray-800 shadow-md">
          <button id="open-modal-btn" class="inline-flex items-center gap-3 px-5 py-2.5 text-md font-medium rounded-xl border border-gray-700 hover:border-indigo-500 hover:text-indigo-400 transition-all bg-gray-800/50">
              <i class="fas fa-plus"></i> Add Device
          </button>
          <div class="ml-auto" id="iot-counter-panel"></div>
        </header>
      
        <main class="flex-1 overflow-y-auto p-8 bg-gray-950">
          <div class="max-w-4xl mx-auto">
            <div id="plugin-dashboard-root" class="bg-gray-900 rounded-2xl p-8 border border-gray-800 shadow-xl">
               <div class="text-center py-12 text-gray-500">Loading IoT Dashboard...</div>
            </div>
          </div>
        </main>
      </div>
      
      <div id="device-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <div class="w-full max-w-2xl max-h-[90vh] bg-black border border-gray-800 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        
          <div class="px-6 py-4 border-b border-gray-800 shrink-0">
            <h3 class="text-xl font-semibold text-white">Configure New Device</h3>
          </div>
          
          <div class="p-6 overflow-y-auto space-y-5 flex-1 min-h-0">
            <div class="flex justify-center pb-2">
              <div class="relative flex items-center bg-gray-900 border border-gray-800 p-1 rounded-xl w-64 h-11 overflow-hidden">
                <button id="btn-select-rest" type="button" class="flex-1 text-center text-xs font-semibold z-10 text-indigo-400 focus:outline-none">REST API</button>
                <button id="btn-select-mqtt" type="button" class="flex-1 text-center text-xs font-semibold z-10 text-gray-500 focus:outline-none">MQTT</button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="block text-sm font-medium text-gray-300">Device Name</label>
                <input type="text" id="dev-name" placeholder="eg. Living Room Sensor" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none">
              </div>
              <div class="space-y-2">
                <label class="block text-sm font-medium text-gray-300">Category</label>
                <select id="dev-category" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none">
                  <option value="sensor">Sensor</option>
                  <option value="actor">Actor</option>
                </select>
              </div>
            </div>
    
            <div id="form-rest" class="space-y-4">
              <div class="space-y-2">
                <label class="block text-sm font-medium text-gray-300">REST API Endpoint URL</label>
                <input type="text" id="rest-url" placeholder="http://192.168.1.50/api/status" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none">
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-gray-300">Method</label>
                  <select id="rest-method" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white">
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                  </select>
                </div>
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-gray-300">Interval</label>
                  <select id="rest-interval" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white">
                    <option value="1000">1s</option>
                    <option value="5000">5s</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 pt-2">
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-gray-300">Username (Optional)</label>
                  <input type="text" id="rest-user" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white">
                </div>
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-gray-300">Password (Optional)</label>
                  <input type="password" id="rest-pass" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white">
                </div>
              </div>
            </div>
    
            <div id="form-mqtt" class="space-y-4 hidden">
              <div class="grid grid-cols-3 gap-4">
                <div class="col-span-2 space-y-2">
                  <label class="block text-sm font-medium text-gray-300">Broker Address</label>
                  <input type="text" id="mqtt-broker" placeholder="127.0.0.1" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white">
                </div>
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-gray-300">Port</label>
                  <input type="text" id="mqtt-port" value="1883" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white">
                </div>
              </div>
              <div class="space-y-2">
                <label class="block text-sm font-medium text-gray-300">Topic</label>
                <input type="text" id="mqtt-topic" placeholder="tele/sensor" class="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white">
              </div>
            </div>
          </div>
    
          <div class="px-6 py-4 bg-gray-950 border-t border-gray-800 flex items-center justify-between shrink-0">
            <div id="test-status" class="text-sm font-medium hidden"></div>
            <div class="flex gap-3 ml-auto">
              <button id="test-connection-btn" class="px-4 py-2 border border-indigo-500/40 text-indigo-400 hover:text-white text-sm font-medium rounded-lg flex items-center gap-2">
                <i id="test-icon" class="fas fa-vial"></i> Test Connection
              </button>
              <button id="cancel-modal-btn" class="px-4 py-2 border border-gray-800 text-sm font-medium rounded-lg text-gray-300 hover:text-white">Cancel</button>
              <button id="save-device-btn" disabled class="px-4 py-2 bg-white text-black text-sm font-medium rounded-lg opacity-50 cursor-not-allowed transition-all">Save Device</button>
            </div>
          </div>
      
        </div>
      </div>
    </div>
  `;

    const modal = document.getElementById('device-modal');
    const formRest = document.getElementById('form-rest');
    const formMqtt = document.getElementById('form-mqtt');
    const btnRest = document.getElementById('btn-select-rest');
    const btnMqtt = document.getElementById('btn-select-mqtt');
    const testBtn = document.getElementById('test-connection-btn');
    const saveBtn = document.getElementById('save-device-btn');
    const testStatus = document.getElementById('test-status');
    const testIcon = document.getElementById('test-icon');

    let isMQTTActive = false;

    const updateDashboardUI = () => {
        const root = document.getElementById('plugin-dashboard-root');
        const counter = document.getElementById('iot-counter-panel');
        if (!root) return;

        if (stateData.devices.length === 0) {
            root.innerHTML = `
               <h2 class="text-xl font-semibold mb-2 text-gray-100">No Devices Tracked</h2>
               <p class="text-gray-400 text-sm">Use the "Add Device" pipeline to verify and store your integrations.</p>
            `;
            if (counter) counter.innerHTML = '';
            return;
        }

        let html = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;
        stateData.devices.forEach(d => {
            const isOnline = d.status === 'online';
            html += `
                <div class="bg-gray-950 border border-gray-800 rounded-xl p-5 flex items-center justify-between shadow-sm">
                    <div>
                        <h4 class="font-semibold text-gray-200 text-md">${d.name}</h4>
                        <p class="text-xs text-gray-500 font-mono mt-0.5">${d.url || d.broker || 'MQTT Node'}</p>
                    </div>
                    <span class="px-2.5 py-1 text-xs font-bold border rounded-full ${isOnline ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}">
                        ● ${d.status.toUpperCase()}
                    </span>
                </div>
            `;
        });
        html += `</div>`;
        root.innerHTML = html;

        if (counter) {
            counter.innerHTML = `
              <div class="text-xs font-semibold tracking-wider text-gray-400 bg-gray-950 border border-gray-800 px-4 py-2 rounded-xl">
                ACTIVE INTEGRATIONS: <span class="text-indigo-400">${stateData.devices.length}</span>
              </div>
            `;
        }
    };

    const loadDevicesFromServer = async () => {
        try {
            stateData.devices = await pluginApi.request('/devices');
            updateDashboardUI();
        } catch (e) {
            console.error("Failed to sync plugin database", e);
        }
    };

    const setProtocol = (toMQTT) => {
        isMQTTActive = toMQTT;
        if (toMQTT) {
            btnMqtt.className = "flex-1 text-center text-xs font-semibold z-10 text-indigo-400 focus:outline-none";
            btnRest.className = "flex-1 text-center text-xs font-semibold z-10 text-gray-500 focus:outline-none";
            formRest.classList.add('hidden');
            formMqtt.classList.remove('hidden');
        } else {
            btnRest.className = "flex-1 text-center text-xs font-semibold z-10 text-indigo-400 focus:outline-none";
            btnMqtt.className = "flex-1 text-center text-xs font-semibold z-10 text-gray-500 focus:outline-none";
            formMqtt.classList.add('hidden');
            formRest.classList.remove('hidden');
        }
        saveBtn.disabled = true;
        saveBtn.classList.add('opacity-50', 'cursor-not-allowed');
        testStatus.classList.add('hidden');
    };

    btnRest?.addEventListener('click', () => setProtocol(false));
    btnMqtt?.addEventListener('click', () => setProtocol(true));

    document.getElementById('open-modal-btn')?.addEventListener('click', () => modal?.classList.remove('hidden'));
    document.getElementById('cancel-modal-btn')?.addEventListener('click', () => modal?.classList.add('hidden'));

    testBtn?.addEventListener('click', async () => {
        const url = document.getElementById('rest-url')?.value;
        if (!isMQTTActive && !url) {
            showToast("Endpoint URL required for testing", "error");
            return;
        }

        testBtn.disabled = true;
        testIcon.className = "fas fa-spinner fa-spin";
        testStatus.className = "text-sm font-medium text-gray-400";
        testStatus.innerHTML = "Invoking connection handshake...";
        testStatus.classList.remove('hidden');

        try {
            const data = await pluginApi.request('/test-connection', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    protocol: isMQTTActive ? 'MQTT' : 'REST API',
                    url,
                    method: document.getElementById('rest-method')?.value,
                    username: document.getElementById('rest-user')?.value,
                    password: document.getElementById('rest-pass')?.value
                })
            });

            if (data.success) {
                testIcon.className = "fas fa-check text-green-400";
                testStatus.className = "text-sm font-medium text-green-400";
                testStatus.innerHTML = "Success (Verified)";
                saveBtn.disabled = false;
                saveBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                showToast("Target connection established", "success");
            } else {
                testIcon.className = "fas fa-times text-red-400";
                testStatus.className = "text-sm font-medium text-red-400";
                testStatus.innerHTML = `Failed: ${data.error}`;
            }
        } catch (e) {
            testStatus.innerHTML = "Network payload invocation error";
        } finally {
            testBtn.disabled = false;
        }
    });

    saveBtn?.addEventListener('click', async () => {
        const payload = {
            name: document.getElementById('dev-name').value || 'Generic Node',
            protocol: isMQTTActive ? 'MQTT' : 'REST API',
            category: document.getElementById('dev-category').value,
            url: isMQTTActive ? null : document.getElementById('rest-url').value,
            broker: isMQTTActive ? document.getElementById('mqtt-broker').value : null
        };

        try {
            await pluginApi.request('/devices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            showToast("Device indexed in decentralized dataset", "success");
            modal.classList.add('hidden');
            loadDevicesFromServer();
        } catch (e) {
            showToast("Database insertion fault", "error");
        }
    });

    await loadDevicesFromServer();

    _wsUnsub = onWsMessage(msg => {
        if (msg.type === 'plugin_event' && msg.pluginId === 'iot') {
            console.log('[iot] WS event:', msg.data);
        }
    });
}

export function unmount() {
    if (_wsUnsub) { _wsUnsub(); _wsUnsub = null; }
    _container = null;
}