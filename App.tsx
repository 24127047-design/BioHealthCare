
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Patient, Alert, DiseaseCategory, AlertLevel } from './types';
import { INITIAL_PATIENTS, generateRandomVitals } from './services/mockData';
import { getDizzinessConfidenceScore } from './services/geminiService';
import VitalsCard from './components/VitalsCard';
import RealTimeChart from './components/RealTimeChart';

const App: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(INITIAL_PATIENTS[0].id);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'alerts' | 'map'>('dashboard');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{ confidenceScore: number, reasoning: string, riskLevel: string } | null>(null);
  
  const historyRef = useRef<Record<string, any[]>>({});

  // Simulation: Update vitals every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prev => prev.map(p => {
        const updated = generateRandomVitals(p);
        
        // Save history
        const hist = historyRef.current[p.id] || [];
        historyRef.current[p.id] = [...hist.slice(-20), { 
          timestamp: new Date().toLocaleTimeString(), 
          heartRate: updated.vitals.heartRate,
          spo2: updated.vitals.spo2,
          stability: updated.vitals.stabilityScore
        }];

        // Auto-detect emergencies
        if (updated.vitals.heartRate > 120 || updated.vitals.spo2 < 90 || updated.vitals.stabilityScore < 50) {
          triggerEmergency(updated);
        }

        return updated;
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const triggerEmergency = useCallback((patient: Patient) => {
    const existing = alerts.find(a => a.patientId === patient.id && a.status === 'UNRESOLVED');
    if (existing) return;

    const newAlert: Alert = {
      id: `ALT-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
      patientId: patient.id,
      patientName: patient.name,
      level: AlertLevel.CRITICAL,
      type: 'Dizziness/Stability Abnormal',
      timestamp: new Date().toISOString(),
      status: 'UNRESOLVED'
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, [alerts]);

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  // Grouped patients for the sidebar
  const groupedPatients = useMemo(() => {
    const groups: Record<DiseaseCategory, Patient[]> = {
      [DiseaseCategory.CARDIAC]: [],
      [DiseaseCategory.STROKE]: [],
      [DiseaseCategory.CANCER]: [],
      [DiseaseCategory.GENERAL]: [],
    };
    patients.forEach(p => groups[p.category].push(p));
    return groups;
  }, [patients]);

  // AI Insight Trigger
  useEffect(() => {
    if (selectedPatient && activeTab === 'dashboard') {
      const fetchAi = async () => {
        setAiAnalysis(null);
        const result = await getDizzinessConfidenceScore(selectedPatient.vitals, selectedPatient.category);
        setAiAnalysis(result);
      };
      fetchAi();
    }
  }, [selectedPatientId, activeTab]);

  const handleVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setAlerts(prev => prev.map(a => 
        a.patientId === selectedPatientId ? { ...a, status: 'VERIFYING' } : a
      ));
    }, 2000);
  };

  const handleDispatch = () => {
    setIsDispatching(true);
    setTimeout(() => {
      setIsDispatching(false);
      setAlerts(prev => prev.map(a => 
        a.patientId === selectedPatientId ? { ...a, status: 'DISPATCHED' } : a
      ));
      alert("Ambulance Dispatched! ETA 8 Minutes.");
    }, 2000);
  };

  const getCategoryColor = (category: DiseaseCategory) => {
    switch(category) {
      case DiseaseCategory.CARDIAC: return 'border-red-500/50 text-red-400 bg-red-500/5';
      case DiseaseCategory.STROKE: return 'border-amber-500/50 text-amber-400 bg-amber-500/5';
      case DiseaseCategory.CANCER: return 'border-purple-500/50 text-purple-400 bg-purple-500/5';
      default: return 'border-blue-500/50 text-blue-400 bg-blue-500/5';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/20">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">BioGuard <span className="text-blue-500">Command</span></h1>
            <p className="text-xs text-slate-500 font-medium">HOSPITAL-CONTROLLED MONITORING SYSTEM</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs text-slate-500">System Status</span>
            <span className="text-emerald-400 text-sm font-semibold flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              SECURE CONNECTED
            </span>
          </div>
          <div className="flex items-center gap-3 pl-6 border-l border-slate-800">
            <div className="text-right">
              <div className="text-sm font-semibold">Dr. Sarah Jenkins</div>
              <div className="text-xs text-slate-500">Emergency Supervisor</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-700">
              <img src="https://picsum.photos/40/40?random=1" alt="Avatar" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Nav */}
        <nav className="w-20 md:w-64 border-r border-slate-800 bg-slate-950 flex flex-col items-center md:items-stretch py-6 gap-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`mx-3 px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'dashboard' ? 'bg-blue-600/10 text-blue-500' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            <span className="hidden md:block font-medium">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('alerts')}
            className={`mx-3 px-4 py-3 rounded-xl flex items-center gap-3 transition-all relative ${activeTab === 'alerts' ? 'bg-red-600/10 text-red-500' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v1m6 0H9" /></svg>
            <span className="hidden md:block font-medium">Critical Alerts</span>
            {alerts.filter(a => a.status === 'UNRESOLVED').length > 0 && (
              <span className="absolute top-2 right-2 md:relative md:top-0 md:right-0 bg-red-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {alerts.filter(a => a.status === 'UNRESOLVED').length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className={`mx-3 px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'map' ? 'bg-emerald-600/10 text-emerald-500' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7l5-2.5 5.553 2.776a1 1 0 01.447.894v10.764a1 1 0 01-1.447.894L15 17l-6 3z" /></svg>
            <span className="hidden md:block font-medium">Emergency Map</span>
          </button>
        </nav>

        {/* Dashboard View */}
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth bg-slate-950/50">
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Grouped Patient List */}
              <div className="lg:col-span-4 space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold">Monitoring Panel</h3>
                  <span className="text-xs text-slate-500 uppercase">{patients.length} Active Sensors</span>
                </div>

                {(Object.entries(groupedPatients) as [DiseaseCategory, Patient[]][]).map(([category, list]) => {
                  if (list.length === 0) return null;
                  const styles = getCategoryColor(category);
                  
                  return (
                    <div key={category} className="space-y-3">
                      <div className={`flex items-center justify-between px-3 py-1.5 rounded-lg border ${styles} font-bold text-xs uppercase tracking-widest`}>
                        <span>{category}</span>
                        <span>{list.length} Patients</span>
                      </div>
                      
                      <div className="space-y-3">
                        {list.map(p => {
                          const hasAlert = alerts.some(a => a.patientId === p.id && a.status === 'UNRESOLVED');
                          const categoryBorder = category === DiseaseCategory.CARDIAC ? 'hover:border-red-500/50' : (category === DiseaseCategory.STROKE ? 'hover:border-amber-500/50' : 'hover:border-purple-500/50');
                          
                          return (
                            <div 
                              key={p.id}
                              onClick={() => setSelectedPatientId(p.id)}
                              className={`p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden ${selectedPatientId === p.id ? 'bg-slate-800 border-blue-500 shadow-lg shadow-blue-500/10' : `bg-slate-900 border-slate-800 ${categoryBorder}`} ${hasAlert ? 'ring-2 ring-red-500 ring-inset animate-pulse' : ''}`}
                            >
                              {/* Disease strip */}
                              <div className={`absolute left-0 top-0 bottom-0 w-1 ${category === DiseaseCategory.CARDIAC ? 'bg-red-500' : (category === DiseaseCategory.STROKE ? 'bg-amber-500' : 'bg-purple-500')}`}></div>
                              
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <div className="font-bold text-slate-100 group-hover:text-blue-400 transition-colors">{p.name}</div>
                                  <div className="text-xs text-slate-500">{p.id} • {p.age}y {p.gender}</div>
                                </div>
                                <div className="text-right">
                                  <div className={`text-[10px] font-bold mono ${p.vitals.heartRate > 100 || p.vitals.heartRate < 60 ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {p.vitals.heartRate} BPM
                                  </div>
                                  <div className={`text-[10px] font-bold mono ${p.vitals.spo2 < 92 ? 'text-red-400' : 'text-blue-400'}`}>
                                    {p.vitals.spo2}% SpO2
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-[10px] mt-3 pt-2 border-t border-slate-800/50">
                                <span className="text-slate-500">Stability Index: <span className={p.vitals.stabilityScore < 60 ? 'text-amber-400' : 'text-emerald-400'}>{p.vitals.stabilityScore}%</span></span>
                                <span className="text-slate-600">Syncing...</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Middle/Right Column: Patient Insight */}
              <div className="lg:col-span-8 space-y-6">
                {selectedPatient ? (
                  <>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                      <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-2 ${selectedPatient.category === DiseaseCategory.CARDIAC ? 'border-red-500 text-red-500' : (selectedPatient.category === DiseaseCategory.STROKE ? 'border-amber-500 text-amber-500' : 'border-purple-500 text-purple-500')}`}>
                            {selectedPatient.name.charAt(0)}
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                              {selectedPatient.name}
                              <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-black tracking-widest ${selectedPatient.category === DiseaseCategory.CARDIAC ? 'bg-red-500/20 text-red-400 border border-red-500/30' : (selectedPatient.category === DiseaseCategory.STROKE ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30')}`}>
                                {selectedPatient.category}
                              </span>
                            </h2>
                            <p className="text-slate-400 text-sm">Patient ID: {selectedPatient.id} | Location: {selectedPatient.location.address}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={handleVerify}
                            disabled={isVerifying}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 border border-slate-700 disabled:opacity-50 transition-colors"
                          >
                            {isVerifying ? 'Calling...' : 'Verify Call'}
                          </button>
                          <button 
                            onClick={handleDispatch}
                            disabled={isDispatching}
                            className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 shadow-lg shadow-red-900/20 disabled:opacity-50 transition-colors"
                          >
                            {isDispatching ? 'Dispatching...' : 'Dispatch EMS'}
                          </button>
                        </div>
                      </div>

                      <div className="p-6">
                        <h4 className="text-sm font-semibold text-slate-500 uppercase mb-4 tracking-wider flex items-center gap-2">
                          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                          Live Biometrics (Sensor Fusion)
                        </h4>
                        <VitalsCard vitals={selectedPatient.vitals} />
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                            <h5 className="text-xs font-bold text-slate-500 uppercase mb-2">Heart Rate Trend</h5>
                            <RealTimeChart 
                              data={historyRef.current[selectedPatient.id] || []} 
                              dataKey="heartRate" 
                              color="#10b981" 
                            />
                          </div>
                          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                            <h5 className="text-xs font-bold text-slate-500 uppercase mb-2">Oxygen Saturation</h5>
                            <RealTimeChart 
                              data={historyRef.current[selectedPatient.id] || []} 
                              dataKey="spo2" 
                              color="#3b82f6" 
                            />
                          </div>
                        </div>

                        {/* AI Insight Box */}
                        <div className="mt-8 p-6 bg-blue-600/5 border border-blue-500/20 rounded-2xl relative overflow-hidden group">
                           <div className="absolute -right-8 -top-8 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl group-hover:bg-blue-600/20 transition-all"></div>
                          <div className="flex items-start gap-4 relative z-10">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl mono shadow-lg transition-transform group-hover:scale-105 ${aiAnalysis && aiAnalysis.confidenceScore > 70 ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'}`}>
                              {aiAnalysis ? aiAnalysis.confidenceScore : '--'}%
                            </div>
                            <div className="flex-1">
                              <h4 className="text-lg font-bold flex items-center gap-2">
                                Dizziness Confidence Score
                                <span className="bg-blue-500/10 text-blue-400 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-widest">AI Clinical Insight</span>
                              </h4>
                              <p className="text-slate-400 text-sm mt-1 leading-relaxed italic">
                                {aiAnalysis ? aiAnalysis.reasoning : "Performing sensor fusion analysis via Gemini Clinical reasoning engine..."}
                              </p>
                              {aiAnalysis && (
                                <div className="mt-4 pt-4 border-t border-blue-500/10 flex flex-wrap items-center gap-4">
                                  <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${aiAnalysis.riskLevel === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
                                    Risk Level: {aiAnalysis.riskLevel}
                                  </span>
                                  <div className="flex gap-2">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase border border-slate-800 px-2 py-0.5 rounded">Stability Fusion</span>
                                    <span className="text-[10px] font-bold text-slate-500 uppercase border border-slate-800 px-2 py-0.5 rounded">Vascular Vector</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 bg-slate-900/20 border border-dashed border-slate-800 rounded-3xl p-12">
                    <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <p className="text-lg font-medium">Select a patient for detailed surveillance</p>
                    <p className="text-sm">Real-time data feeds will appear here automatically</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Critical Incident Logs</h2>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full text-xs font-bold uppercase">Critical: {alerts.filter(a => a.level === AlertLevel.CRITICAL).length}</span>
                  <span className="px-3 py-1 bg-slate-800 text-slate-400 rounded-full text-xs font-bold uppercase">Total History: {alerts.length}</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <table className="w-full text-left">
                  <thead className="bg-slate-950/50 border-b border-slate-800">
                    <tr>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase">Alert ID</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase">Patient</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase">Incident Type</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase">Timestamp</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {alerts.length > 0 ? alerts.map(alert => (
                      <tr key={alert.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 mono text-sm text-slate-400">{alert.id}</td>
                        <td className="p-4 font-bold text-slate-200">{alert.patientName}</td>
                        <td className="p-4">
                          <span className="text-red-400 font-medium">{alert.type}</span>
                        </td>
                        <td className="p-4 text-slate-400 text-sm">
                          {new Date(alert.timestamp).toLocaleString()}
                        </td>
                        <td className="p-4">
                          <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${alert.status === 'UNRESOLVED' ? 'bg-red-500/20 text-red-400' : (alert.status === 'VERIFYING' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400')}`}>
                            {alert.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => {
                              setSelectedPatientId(alert.patientId);
                              setActiveTab('dashboard');
                            }}
                            className="text-blue-500 hover:text-blue-400 text-sm font-semibold underline underline-offset-4"
                          >
                            Investigate
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={6} className="p-12 text-center text-slate-500 italic">No critical incidents recorded. Monitoring is stable.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'map' && (
            <div className="h-full flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Emergency GPS Tracking</h2>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
                    <span className="text-sm text-slate-300">Active Emergencies</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                    <span className="text-sm text-slate-300">Ambulance Fleet</span>
                  </div>
                </div>
              </div>

              {/* Mock Map Container */}
              <div className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/-74.0060,40.7128,12,0/800x600?access_token=mock')] bg-cover opacity-30 grayscale invert"></div>
                
                {/* Simulated Grid Lines */}
                <div className="absolute inset-0 grid grid-cols-12 grid-rows-12 pointer-events-none opacity-20">
                  {Array.from({length: 144}).map((_, i) => (
                    <div key={i} className="border-[0.5px] border-slate-700"></div>
                  ))}
                </div>

                {/* Patient Markers */}
                {patients.map(p => {
                  const isEmergency = alerts.some(a => a.patientId === p.id && a.status === 'UNRESOLVED');
                  return (
                    <div 
                      key={p.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125 z-10"
                      style={{ 
                        left: `${((p.location.lng + 74.01) * 2000) % 100}%`, 
                        top: `${((p.location.lat - 40.71) * 2000) % 100}%` 
                      }}
                      onClick={() => {
                        setSelectedPatientId(p.id);
                        setActiveTab('dashboard');
                      }}
                    >
                      <div className={`relative flex items-center justify-center ${isEmergency ? 'w-10 h-10' : 'w-6 h-6'}`}>
                        <div className={`absolute inset-0 rounded-full ${isEmergency ? 'bg-red-500/40 animate-ping' : 'bg-emerald-500/20'}`}></div>
                        <div className={`w-4 h-4 rounded-full border-2 border-slate-950 ${isEmergency ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
                      </div>
                      <div className="bg-slate-950/80 backdrop-blur px-2 py-1 rounded text-[10px] mt-1 border border-slate-800 whitespace-nowrap font-bold">
                        {p.name} ({p.category.charAt(0)})
                      </div>
                    </div>
                  );
                })}

                {/* Map Legend/UI Overlay */}
                <div className="absolute bottom-6 right-6 p-4 bg-slate-950/90 border border-slate-800 rounded-xl backdrop-blur-md shadow-2xl w-64">
                  <h4 className="text-xs font-bold uppercase text-slate-500 mb-3">Dispatch Hub</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-300">Unit AMB-09</span>
                      <span className="text-[10px] text-emerald-400 font-bold">AVAILABLE</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-300">Unit AMB-12</span>
                      <span className="text-[10px] text-blue-400 font-bold">EN ROUTE</span>
                    </div>
                    <hr className="border-slate-800" />
                    <button className="w-full bg-blue-600 py-2 rounded-lg text-xs font-bold hover:bg-blue-500 transition-colors shadow-lg">
                      Optimize Fleet Logistics
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Footer / Connection Status */}
      <footer className="h-8 bg-slate-950 border-t border-slate-800 px-6 flex items-center justify-between text-[10px] font-medium text-slate-500 uppercase tracking-widest">
        <div className="flex gap-4">
          <span>LATENCY: 12ms</span>
          <span>SENSORS ACTIVE: {patients.length} UNIT(S)</span>
          <span>UPTIME: 99.998%</span>
        </div>
        <div className="flex gap-4 items-center">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> ENCRYPTED AES-256</span>
          <span>HOSPITAL ADMIN NODE #42</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
