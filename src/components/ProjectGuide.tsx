import React from 'react';
import Markdown from 'react-markdown';
import { BookOpen, Code, FileText, Lightbulb, Zap } from 'lucide-react';

const projectContent = `
# Intelligent Battery Pack Safety System using Anomaly Detection ML

## 1. Project Description and Objective
This project aims to develop a software-based safety monitoring system for Lithium-ion battery packs. Traditional systems rely on fixed thresholds (e.g., "if temperature > 60°C, shut down"). However, early faults like internal short circuits or electrolyte leakage often manifest as subtle **anomalies** that stay within normal thresholds but deviate from expected patterns.

**Objective:**
- Detect early-stage battery faults using Machine Learning.
- Implement Z-Score and Isolation Forest algorithms for real-time monitoring.
- Provide a visual dashboard for parameter analysis.

## 2. System Architecture
\`\`\`text
[ Battery Pack Sensors ] -> [ Data Acquisition ] -> [ Preprocessing ]
                                                            |
                                                            v
[ Alert Generation ] <- [ Anomaly Detection Models ] <- [ Feature Engineering ]
      |                        (Z-Score, IF)
      v
[ Dashboard Visualization ]
\`\`\`

## 3. Dataset Structure
The system uses a multivariate time-series dataset.
| Timestamp | Voltage (V) | Current (A) | Temperature (°C) | Label (0/1) |
|-----------|-------------|-------------|------------------|-------------|
| 10:00:01  | 3.72        | 2.10        | 25.4             | 0           |
| 10:00:02  | 3.71        | 2.15        | 25.6             | 0           |
| 10:00:03  | 4.80 (Anom) | 2.12        | 25.5             | 1           |

## 4. Machine Learning Models
### Z-Score (Statistical)
Identifies outliers by measuring how many standard deviations a data point is from the mean.
- **Formula:** $z = (x - \mu) / \sigma$
- **Threshold:** Typically $|z| > 3$.

### Isolation Forest (ML)
An unsupervised algorithm that "isolates" observations by randomly selecting a feature and then randomly selecting a split value between the maximum and minimum values of the selected feature. Anomalies are easier to isolate and thus have shorter path lengths in the trees.

## 5. Python Implementation Code
Here is the core logic for the anomaly detection system:

\`\`\`python
import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from scipy import stats

# 1. Load Dataset
data = pd.read_csv('battery_data.csv')

# 2. Z-Score Detection
z_scores = np.abs(stats.zscore(data[['Voltage', 'Temperature']]))
data['z_anomaly'] = (z_scores > 3).any(axis=1)

# 3. Isolation Forest Detection
model = IsolationForest(contamination=0.05, random_state=42)
data['if_anomaly'] = model.fit_predict(data[['Voltage', 'Current', 'Temperature']])
data['if_anomaly'] = data['if_anomaly'].map({1: 0, -1: 1}) # Convert to 0/1

# 4. Alert Logic
def check_safety(row):
    if row['z_anomaly'] or row['if_anomaly']:
        return "CRITICAL: Anomaly Detected!"
    return "Safe"

data['Status'] = data.apply(check_safety, axis=1)
print(data[data['Status'] != "Safe"].head())
\`\`\`

## 7. Real-time Data Simulation (Python)
To test the anomaly detection system, you can use the following Python script to simulate a real-time stream of battery data. This script generates normal readings with random noise and injects anomalies like voltage spikes or thermal runaway at random intervals.

\`\`\`python
import time
import random
import json
from datetime import datetime

def generate_battery_data():
    """
    Simulates real-time battery sensor data.
    Normal ranges:
    - Voltage: 3.2V to 4.2V
    - Current: 0.5A to 5.0A
    - Temperature: 20°C to 35°C
    """
    while True:
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Base normal values
        voltage = round(random.uniform(3.6, 3.8), 2)
        current = round(random.uniform(1.5, 2.5), 2)
        temperature = round(random.uniform(24.0, 28.0), 2)
        
        # Randomly inject anomalies (2% chance)
        anomaly_type = None
        if random.random() < 0.02:
            fault_trigger = random.random()
            if fault_trigger < 0.33:
                voltage = round(random.uniform(4.5, 5.5), 2) # Overvoltage
                anomaly_type = "Voltage Spike"
            elif fault_trigger < 0.66:
                temperature = round(random.uniform(50.0, 80.0), 2) # Thermal Runaway
                anomaly_type = "Overheating"
            else:
                current = round(random.uniform(15.0, 25.0), 2) # Short Circuit
                anomaly_type = "Current Surge"
        
        data_point = {
            "timestamp": timestamp,
            "voltage": voltage,
            "current": current,
            "temperature": temperature,
            "anomaly_detected": anomaly_type is not None,
            "fault_label": anomaly_type if anomaly_type else "Normal"
        }
        
        # Output as JSON string (simulating a stream)
        print(json.dumps(data_point))
        
        # Wait for 1 second before next reading
        time.sleep(1)

if __name__ == "__main__":
    print("Starting Battery Data Simulation Stream...")
    print("Press Ctrl+C to stop.")
    try:
        generate_battery_data()
    except KeyboardInterrupt:
        print("\nSimulation stopped.")
\`\`\`

## 8. Advantages
- **Early Detection:** Catches faults before they reach dangerous thresholds.
- **Multivariate Analysis:** Can detect anomalies that occur only when multiple parameters combine in a specific way.
- **Adaptive:** Can learn the "normal" behavior of different battery types without manual tuning.

## 9. Future Enhancements
- Integration with Cloud for remote fleet monitoring.
- Remaining Useful Life (RUL) prediction using LSTM/RNN.
- Hardware-in-the-loop (HIL) testing with real BMS controllers.
`;

export default function ProjectGuide() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-indigo-600 p-8 text-white">
        <h2 className="text-3xl font-bold mb-2">Project Documentation</h2>
        <p className="opacity-90">Full guide for engineering students and project reports.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4">
        <div className="p-6 border-r border-slate-100 bg-slate-50/50 space-y-2">
          <SidebarItem icon={<FileText size={18}/>} label="Description" />
          <SidebarItem icon={<Zap size={18}/>} label="Architecture" />
          <SidebarItem icon={<Code size={18}/>} label="Python Implementation" />
          <SidebarItem icon={<Lightbulb size={18}/>} label="Future Scope" />
        </div>
        
        <div className="lg:col-span-3 p-8 prose prose-slate max-w-none">
          <div className="markdown-body">
            <Markdown>{projectContent}</Markdown>
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarItem({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white hover:shadow-sm cursor-pointer transition-all text-slate-600 hover:text-indigo-600">
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
