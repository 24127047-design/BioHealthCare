
export enum DiseaseCategory {
  CARDIAC = 'Cardiac',
  STROKE = 'Stroke',
  CANCER = 'Cancer',
  GENERAL = 'General Monitoring'
}

export enum AlertLevel {
  STABLE = 'STABLE',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL'
}

export interface Vitals {
  heartRate: number;
  spo2: number;
  bpSystolic: number;
  bpDiastolic: number;
  stabilityScore: number; // 0-100, motion stability
  ecgStatus: 'Normal' | 'Arrhythmia' | 'Tachycardia' | 'Bradycardia';
  timestamp: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  category: DiseaseCategory;
  lastSync: string;
  vitals: Vitals;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  contact: string;
  caregiver: string;
}

export interface Alert {
  id: string;
  patientId: string;
  patientName: string;
  level: AlertLevel;
  type: string;
  timestamp: string;
  status: 'UNRESOLVED' | 'VERIFYING' | 'DISPATCHED' | 'RESOLVED';
}
