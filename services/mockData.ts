
import { Patient, DiseaseCategory, AlertLevel, Alert } from '../types';

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'P001',
    name: 'Robert Henderson',
    age: 68,
    gender: 'Male',
    category: DiseaseCategory.CARDIAC,
    lastSync: new Date().toISOString(),
    contact: '+1-555-0101',
    caregiver: 'Sarah Henderson (Daughter)',
    location: {
      lat: 40.7128,
      lng: -74.0060,
      address: '124 Park Ave, New York, NY'
    },
    vitals: {
      heartRate: 72,
      spo2: 98,
      bpSystolic: 120,
      bpDiastolic: 80,
      stabilityScore: 95,
      ecgStatus: 'Normal',
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'P004',
    name: 'James Wilson',
    age: 62,
    gender: 'Male',
    category: DiseaseCategory.CARDIAC,
    lastSync: new Date().toISOString(),
    contact: '+1-555-0104',
    caregiver: 'Mary Wilson (Spouse)',
    location: {
      lat: 40.7150,
      lng: -74.0080,
      address: '88 Wall St, New York, NY'
    },
    vitals: {
      heartRate: 78,
      spo2: 97,
      bpSystolic: 135,
      bpDiastolic: 85,
      stabilityScore: 92,
      ecgStatus: 'Normal',
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'P002',
    name: 'Eleanor Vance',
    age: 74,
    gender: 'Female',
    category: DiseaseCategory.STROKE,
    lastSync: new Date().toISOString(),
    contact: '+1-555-0102',
    caregiver: 'Luke Vance (Son)',
    location: {
      lat: 40.7306,
      lng: -73.9352,
      address: '45 Queens Blvd, Long Island City, NY'
    },
    vitals: {
      heartRate: 88,
      spo2: 94,
      bpSystolic: 145,
      bpDiastolic: 95,
      stabilityScore: 65,
      ecgStatus: 'Normal',
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'P005',
    name: 'Martha Stewart',
    age: 81,
    gender: 'Female',
    category: DiseaseCategory.STROKE,
    lastSync: new Date().toISOString(),
    contact: '+1-555-0105',
    caregiver: 'Kevin Stewart (Son)',
    location: {
      lat: 40.7350,
      lng: -73.9400,
      address: '12 Greenpoint Ave, Brooklyn, NY'
    },
    vitals: {
      heartRate: 65,
      spo2: 95,
      bpSystolic: 155,
      bpDiastolic: 90,
      stabilityScore: 58,
      ecgStatus: 'Normal',
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'P003',
    name: 'Arjun Mehta',
    age: 55,
    gender: 'Male',
    category: DiseaseCategory.CANCER,
    lastSync: new Date().toISOString(),
    contact: '+1-555-0103',
    caregiver: 'Priya Mehta (Spouse)',
    location: {
      lat: 40.7580,
      lng: -73.9855,
      address: 'Times Square Medical Plaza, NY'
    },
    vitals: {
      heartRate: 105,
      spo2: 89,
      bpSystolic: 110,
      bpDiastolic: 70,
      stabilityScore: 40,
      ecgStatus: 'Arrhythmia',
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'P006',
    name: 'Linda Chen',
    age: 49,
    gender: 'Female',
    category: DiseaseCategory.CANCER,
    lastSync: new Date().toISOString(),
    contact: '+1-555-0106',
    caregiver: 'David Chen (Brother)',
    location: {
      lat: 40.7600,
      lng: -73.9900,
      address: '250 W 57th St, New York, NY'
    },
    vitals: {
      heartRate: 92,
      spo2: 93,
      bpSystolic: 105,
      bpDiastolic: 65,
      stabilityScore: 75,
      ecgStatus: 'Normal',
      timestamp: new Date().toISOString()
    }
  }
];

export const generateRandomVitals = (current: Patient): Patient => {
  const v = current.vitals;
  const jitter = (n: number, range: number) => n + (Math.random() * range - range/2);
  
  return {
    ...current,
    lastSync: new Date().toISOString(),
    vitals: {
      ...v,
      heartRate: Math.round(jitter(v.heartRate, 4)),
      spo2: Math.min(100, Math.max(80, Math.round(jitter(v.spo2, 1)))),
      bpSystolic: Math.round(jitter(v.bpSystolic, 2)),
      bpDiastolic: Math.round(jitter(v.bpDiastolic, 2)),
      stabilityScore: Math.min(100, Math.max(0, Math.round(jitter(v.stabilityScore, 2)))),
      timestamp: new Date().toISOString()
    }
  };
};
