export interface BatteryReading {
  timestamp: string;
  voltage: number; // V
  current: number; // A
  temperature: number; // °C
  isAnomaly: boolean;
  anomalyScore: number;
  anomalyType?: 'Z-Score' | 'Isolation Forest' | 'Both';
}

export interface ProjectSection {
  id: string;
  title: string;
  content: string;
}
