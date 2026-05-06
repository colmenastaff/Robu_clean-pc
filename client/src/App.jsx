import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Zap, Trash2, Cpu, HardDrive, RefreshCw, 
  Activity, EyeOff, PackageMinus, Flame, Gauge, 
  LayoutDashboard, Settings, Info, Bell, Eraser, CheckCircle2, AlertCircle, X, Thermometer, Rocket, ExternalLink, HardDriveDownload, FileText
} from 'lucide-react';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [hwStats, setHwStats] = useState(null);
  const [loading, setLoading] = useState({});
  const [logs, setLogs] = useState(["[SÑOR TRAGABUCHES] Generador de informes activado."]);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [driverList, setDriverList] = useState([]);
  
  const [showSentencia, setShowSentencia] = useState(false);
  const [showDrivers, setShowDrivers] = useState(false);
  const [sentenciaTasks, setSentenciaTasks] = useState([]);
  const [sentenciaFinished, setSentenciaFinished] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try { const { data } = await axios.get(`${API_BASE}/stats`); setHwStats(data); } catch (err) {}
    };
    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    checkUpdates();
    return () => clearInterval(interval);
  }, []);

  const addLog = (msg) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 30));
  };

  const setRunning = (key, val) => setLoading(prev => ({ ...prev, [key]: val }));

  const runAction = async (endpoint, key, label) => {
    if (showSentencia) {
      setSentenciaTasks(prev => [...prev, { id: key, label, status: 'running' }]);
      try { await axios.post(`${API_BASE}/${endpoint}`); setSentenciaTasks(prev => prev.map(t => t.id === key ? { ...t, status: 'done' } : t)); } catch (err) { setSentenciaTasks(prev => prev.map(t => t.id === key ? { ...t, status: 'error' } : t)); }
    } else {
      setRunning(key, true);
      addLog(`Ejecutando: ${label}...`);
      try { await axios.post(`${API_BASE}/${endpoint}`); addLog(`${label} completado.`); } catch (err) { addLog(`ERROR: ${err.message}`); } finally { setRunning(key, false); }
    }
  };

  const auditDrivers = async () => {
    setDriverList([]);
    setShowDrivers(true);
    setRunning('audit', true);
    addLog("Iniciando auditoría profunda de hardware...");
    try {
      const { data } = await axios.get(`${API_BASE}/drivers`);
      setDriverList(data);
      addLog("Informe de hardware generado.");
    } catch (err) { addLog("Error en auditoría."); } finally { setRunning('audit', false); }
  };

  const checkUpdates = async () => {
    try { const { data } = await axios.get(`${API_BASE}/updates`); setUpdateInfo(data); } catch (err) {}
  };

  const generatePDF = () => {
    window.print();
  };

  const startSentenciaReal = async () => {
    setShowSentencia(true);
    setSentenciaFinished(false);
    setSentenciaTasks([]);
    await runAction('clean', 'clean', 'Purgando toda la caché del sistema');
    await runAction('liberate/ram', 'ram', 'Liberando memoria RAM (Standby List)');
    await runAction('automate/startup', 'startup', 'Optimizando programas de inicio');
    await runAction('optimize', 'optimize', 'Optimizando latencia y SSD');
    await runAction('privacy', 'privacy', 'Reforzando blindaje de privacidad');
    setSentenciaFinished(true);
  };

  return (
    <div className="app-wrapper">
      <aside className="sidebar no-print">
        <div className="sidebar-logo-container">
          <div className="logo-circle">
            <img src="/logo.png" alt="Tragabuches" onError={(e) => e.target.src = 'https://via.placeholder.com/150/ff3b3b/ffffff?text=ROBU'} />
          </div>
          <h2 className="text-gradient" style={{marginTop: '1rem', fontSize: '1.2rem'}}>ROBU TOTAL</h2>
        </div>
        <nav>
          <div className="nav-item active"><LayoutDashboard size={20}/> Dashboard</div>
          <div className="nav-item" onClick={auditDrivers}><HardDriveDownload size={20}/> Auditoría Drivers</div>
          <div className="nav-item" onClick={() => runAction('debloat', 'debloat', 'Purga de Apps')}><PackageMinus size={20}/> Debloater</div>
          <div className="nav-item" onClick={() => runAction('automate/startup', 'startup', 'Optimizar Inicio')}><Rocket size={20}/> Optimizar Inicio</div>
        </nav>
        <div className="sidebar-status"><div className="status-dot animate-pulse" /><span>Sheriff en línea</span></div>
      </aside>

      <main className="main-viewport">
        {/* CABECERA PARA IMPRESION (SOLO VISIBLE AL IMPRIMIR) */}
        <div className="print-only">
           <h1 style={{color: 'black', marginBottom: '1rem'}}>INFORME DE AUDITORÍA HARDWARE - ROBU_CLEAN-PC</h1>
           <p>Fecha: {new Date().toLocaleString()}</p>
           <hr style={{margin: '1rem 0'}} />
        </div>

        <div className="hero-stats no-print">
          <StatCard label="CPU" value={hwStats?.cpu.load || 0} unit="%" temp={hwStats?.cpu.temp} icon={<Cpu size={20}/>} color="var(--neon-red)" />
          <StatCard label="RAM" value={hwStats?.ram.percent || 0} unit="%" subText={`${hwStats?.ram.used} GB`} icon={<Activity size={20}/>} color="var(--neon-cyan)" />
          <StatCard label="GPU" value={hwStats?.gpu.utilization || 0} unit="%" temp={hwStats?.gpu.temp} subText={hwStats?.gpu.model} icon={<Zap size={20}/>} color="var(--neon-orange)" />
          <StatCard label="DISCO" value={hwStats?.disk.used || 0} unit="%" subText={`${hwStats?.disk.size} GB`} icon={<HardDrive size={20}/>} color="#fff" />
        </div>

        <div className="big-btn-container no-print">
           <button className="btn-total-sentencia" onClick={startSentenciaReal}>
             <Flame size={32} /> SENTENCIA ABSOLUTA
           </button>
        </div>

        <div className="action-grid no-print">
           <div className="console-box">
             <div style={{color: 'var(--text-dim)', marginBottom: '1rem'}}>--- TERMINAL DE TRAGABUCHES ---</div>
             {logs.map((log, i) => <div key={i} style={{marginBottom: '4px', fontSize: '0.8rem'}}>{log}</div>)}
           </div>
           <div className="update-panel">
              <h3 style={{marginBottom: '1.5rem', fontFamily: 'Orbitron'}}>Mantenimiento Pro</h3>
              <div className="up-item">
                 <span>Auditoría de Controladores</span>
                 <button className="btn-small" onClick={auditDrivers} disabled={loading.audit}>ESCANEAR</button>
              </div>
              <div className="up-item">
                 <span>Informe de Salud</span>
                 <button className="btn-small" style={{borderColor: 'var(--neon-cyan)', color: 'var(--neon-cyan)'}} onClick={auditDrivers}>GENERAR PDF</button>
              </div>
           </div>
        </div>

        {/* LISTADO DE DRIVERS PARA IMPRESION Y PANTALLA */}
        {showDrivers && (
          <div className={showDrivers ? 'drivers-report-active' : ''}>
             <div className="modal-header no-print">
                <HardDriveDownload color="var(--neon-cyan)" size={32} />
                <h2>AUDITORÍA DE CONTROLADORES</h2>
                <div style={{marginLeft: 'auto', display: 'flex', gap: '1rem'}}>
                   <button className="btn-small" onClick={generatePDF} style={{borderColor: '#fff'}}>
                      <FileText size={14} /> PDF
                   </button>
                   <X className="close-btn" onClick={() => setShowDrivers(false)} />
                </div>
             </div>
             
             <div className="driver-list">
                {loading.audit ? (
                  <div style={{textAlign: 'center', padding: '3rem'}} className="no-print">
                    <RefreshCw className="animate-spin" size={48} style={{color: 'var(--neon-cyan)', marginBottom: '1rem'}} />
                    <p style={{fontFamily: 'Orbitron'}}>AUDITANDO HARDWARE...</p>
                  </div>
                ) : (
                  Array.isArray(driverList) && driverList.map((d, i) => (
                    <div key={i} className={`driver-card ${d.Status === 'Critical' ? 'critical' : d.Status === 'Outdated' ? 'outdated' : 'updated'}`}>
                      <div className="driver-info">
                        <h4>{d.Name}</h4>
                        <span>Versión: {d.Version} | Fecha: {d.Date}</span>
                        <div className="status-label">
                           {d.Status === 'Critical' ? '¡CRÍTICO! ACTUALIZAR' : d.Status === 'Outdated' ? 'ACTUALIZACIÓN RECOMENDADA' : 'SISTEMA OK'}
                        </div>
                      </div>
                      <a href={d.Link} target="_blank" className="btn-small no-print">BUSCAR</a>
                    </div>
                  ))
                )}
             </div>
          </div>
        )}
      </main>

      {/* MODAL SENTENCIA */}
      <AnimatePresence>
        {showSentencia && (
          <motion.div className="modal-overlay no-print" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="sentencia-modal" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              <div className="modal-header">
                <Flame color="var(--neon-red)" size={32} />
                <h2>SENTENCIA ABSOLUTA</h2>
              </div>
              <div className="tasks-container">
                {sentenciaTasks.map((t, i) => (
                  <div key={i} className={`task-row ${t.status}`}>
                    {t.status === 'running' ? <RefreshCw className="animate-spin" size={20} /> : <CheckCircle2 color={t.status === 'done' ? '#00ff00' : '#ff4444'} size={20} />}
                    <span>{t.label}</span>
                  </div>
                ))}
              </div>
              {sentenciaFinished && (
                <div className="summary-card">
                  <h3>SISTEMA PURIFICADO</h3>
                  <button className="btn-primary" onClick={() => setShowSentencia(false)}>CERRAR</button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ label, value, unit, icon, color, subText, temp }) {
  return (
    <motion.div className="stat-card" style={{ '--accent-color': color }} whileHover={{ scale: 1.02 }}>
      <div className="stat-header">
        <span style={{color: 'var(--text-dim)', fontSize: '0.7rem'}}>{label}</span>
        {temp > 0 && <div className={`temp-badge ${temp > 75 ? 'hot' : ''}`}>{Math.round(temp)}°C</div>}
        {icon}
      </div>
      <div className="stat-value-large">{value}<span style={{fontSize: '1rem'}}>{unit}</span></div>
      <div style={{fontSize: '0.65rem', color: 'var(--text-dim)', height: '1.2rem', overflow: 'hidden'}}>{subText}</div>
      <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: `${value}%` }} /></div>
    </motion.div>
  );
}

export default App;
