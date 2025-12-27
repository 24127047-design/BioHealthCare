
import React from 'react';
import { Vitals, AlertLevel } from '../types';

interface Props {
  vitals: Vitals;
}

const VitalsCard: React.FC<Props> = ({ vitals }) => {
  const getStatusColor = (val: number, type: 'hr' | 'spo2' | 'stability') => {
    if (type === 'hr') return (val < 60 || val > 100) ? 'text-red-500' : 'text-emerald-400';
    if (type === 'spo2') return val < 92 ? 'text-red-500' : 'text-emerald-400';
    if (type === 'stability') return val < 60 ? 'text-amber-500' : 'text-emerald-400';
    return 'text-slate-400';
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
        <div className="text-xs text-slate-500 uppercase font-semibold mb-1">Heart Rate</div>
        <div className={`text-2xl font-bold mono ${getStatusColor(vitals.heartRate, 'hr')}`}>
          {vitals.heartRate} <span className="text-sm font-normal text-slate-500">BPM</span>
        </div>
      </div>
      <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
        <div className="text-xs text-slate-500 uppercase font-semibold mb-1">SpO₂</div>
        <div className={`text-2xl font-bold mono ${getStatusColor(vitals.spo2, 'spo2')}`}>
          {vitals.spo2}<span className="text-sm font-normal text-slate-500">%</span>
        </div>
      </div>
      <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
        <div className="text-xs text-slate-500 uppercase font-semibold mb-1">Blood Pressure</div>
        <div className="text-2xl font-bold mono text-emerald-400">
          {vitals.bpSystolic}<span className="text-slate-600">/</span>{vitals.bpDiastolic}
        </div>
      </div>
      <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
        <div className="text-xs text-slate-500 uppercase font-semibold mb-1">Stability</div>
        <div className={`text-2xl font-bold mono ${getStatusColor(vitals.stabilityScore, 'stability')}`}>
          {vitals.stabilityScore}<span className="text-sm font-normal text-slate-500">%</span>
        </div>
      </div>
      <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
        <div className="text-xs text-slate-500 uppercase font-semibold mb-1">ECG Rhythm</div>
        <div className={`text-xl font-bold mono ${vitals.ecgStatus === 'Normal' ? 'text-emerald-400' : 'text-red-500'}`}>
          {vitals.ecgStatus}
        </div>
      </div>
      <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
        <div className="text-xs text-slate-500 uppercase font-semibold mb-1">System Health</div>
        <div className="text-xl font-bold mono text-emerald-400">OPTIMAL</div>
      </div>
    </div>
  );
};

export default VitalsCard;
