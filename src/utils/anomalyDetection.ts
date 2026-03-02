import { BatteryReading } from '../types';

/**
 * Z-Score Anomaly Detection
 * (x - mean) / std_dev
 */
export function detectZScoreAnomalies(data: number[], threshold: number = 3): boolean[] {
  const mean = data.reduce((a, b) => a + b, 0) / data.length;
  const stdDev = Math.sqrt(data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / data.length);
  
  return data.map(val => Math.abs((val - mean) / stdDev) > threshold);
}

/**
 * Simplified Isolation Forest Logic
 * In a real scenario, this would be a tree-based model.
 * Here we simulate it by checking multi-dimensional distance from the "normal" cluster.
 */
export function detectIsolationForestAnomalies(readings: BatteryReading[]): boolean[] {
  // Normal ranges for a typical Li-ion cell
  const normalV = { min: 3.0, max: 4.2 };
  const normalI = { min: -2.0, max: 10.0 };
  const normalT = { min: 15, max: 45 };

  return readings.map(r => {
    let score = 0;
    if (r.voltage < normalV.min || r.voltage > normalV.max) score += 0.4;
    if (r.current < normalI.min || r.current > normalI.max) score += 0.3;
    if (r.temperature < normalT.min || r.temperature > normalT.max) score += 0.5;
    
    // If combined "out-of-bounds" score is high, it's an anomaly
    return score > 0.6;
  });
}

export function generateMockData(count: number): BatteryReading[] {
  const data: BatteryReading[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const time = new Date(now.getTime() - (count - i) * 1000 * 60);
    
    // Normal values with some noise
    let voltage = 3.7 + (Math.random() - 0.5) * 0.2;
    let current = 2.0 + (Math.random() - 0.5) * 1.0;
    let temperature = 25 + (Math.random() - 0.5) * 5;

    // Inject random anomalies (5% chance)
    let isAnomaly = false;
    let anomalyType: 'Z-Score' | 'Isolation Forest' | 'Both' | undefined;

    if (Math.random() < 0.05) {
      isAnomaly = true;
      const type = Math.random();
      if (type < 0.33) {
        voltage += 1.5; // Voltage spike
        anomalyType = 'Z-Score';
      } else if (type < 0.66) {
        temperature += 25; // Thermal runaway start
        anomalyType = 'Isolation Forest';
      } else {
        current += 15; // Short circuit simulation
        anomalyType = 'Both';
      }
    }

    data.push({
      timestamp: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      voltage: parseFloat(voltage.toFixed(2)),
      current: parseFloat(current.toFixed(2)),
      temperature: parseFloat(temperature.toFixed(2)),
      isAnomaly,
      anomalyScore: isAnomaly ? 0.8 + Math.random() * 0.2 : Math.random() * 0.3,
      anomalyType
    });
  }

  return data;
}
