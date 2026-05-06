const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const si = require('systeminformation');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const SCRIPT_PATH = path.join(__dirname, '..', 'scripts', 'cleaner.ps1');

function runPowerShell(mode) {
    return new Promise((resolve, reject) => {
        const command = `powershell -ExecutionPolicy Bypass -File "${SCRIPT_PATH}" -Mode ${mode}`;
        exec(command, { maxBuffer: 1024 * 1024 * 5 }, (error, stdout, stderr) => {
            if (error) { reject(error); return; }
            try { resolve(JSON.parse(stdout)); } catch (e) { resolve({ raw: stdout }); }
        });
    });
}

app.get('/api/stats', async (req, res) => {
    try {
        const cpuLoad = await si.currentLoad();
        const cpuTemp = await si.cpuTemperature();
        const mem = await si.mem();
        const gpu = await si.graphics();
        const disk = await si.fsSize();
        res.json({
            cpu: { load: Math.round(cpuLoad.currentLoad), temp: cpuTemp.main || 0 },
            ram: { used: (mem.active/1024/1024/1024).toFixed(1), total: (mem.total/1024/1024/1024).toFixed(0), percent: Math.round((mem.active/mem.total)*100) },
            gpu: gpu.controllers.map(c => ({ model: c.model, utilization: c.utilizationGpu || 0, temp: c.temperatureGpu || 0 }))[0],
            disk: disk.map(d => ({ drive: d.fs, used: Math.round(d.use), size: (d.size/1024/1024/1024).toFixed(0) }))[0]
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Nuevos Endpoints Automatizados
app.post('/api/automate/startup', async (req, res) => {
    try { const r = await runPowerShell('startup'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/automate/chipset', async (req, res) => {
    try { const r = await runPowerShell('chipset'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/drivers', async (req, res) => {
    try { const r = await runPowerShell('drivers'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});

// ... [OTROS ENDPOINTS SE MANTIENEN] ...
app.get('/api/scan', async (req, res) => {
    try { const r = await runPowerShell('scan'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/clean', async (req, res) => {
    try { const r = await runPowerShell('clean'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/updates', async (req, res) => {
    try { const r = await runPowerShell('updates'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/optimize', async (req, res) => {
    try { const r = await runPowerShell('optimize'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/debloat', async (req, res) => {
    try { const r = await runPowerShell('debloat'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/privacy', async (req, res) => {
    try { const r = await runPowerShell('privacy'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/liberate/ram', async (req, res) => {
    try { const r = await runPowerShell('ram'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/liberate/cpu', async (req, res) => {
    try { const r = await runPowerShell('cpu'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/liberate/gpu', async (req, res) => {
    try { const r = await runPowerShell('gpu'); res.json(r); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(PORT, () => {
    console.log(`Robu_clean-pc TOTAL Server running on http://localhost:${PORT}`);
});
