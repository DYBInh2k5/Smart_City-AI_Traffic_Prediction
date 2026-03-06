# Smart City - AI Traffic Prediction 🚦🏙️

A real-time traffic prediction and route optimization system built for the **ASEAN AI Hackathon 2026**.

## 📑 Project Overview
This project addresses urban congestion in ASEAN cities by using AI to "read the heartbeat" of the city. It predicts future traffic states and suggests optimal routes that avoid predicted congestion, not just current traffic.

## 🚀 Features
- **Real-time Traffic Monitoring**: Live heatmap of city road segments with speed and status indicators.
- **AI Traffic Prediction**: XGBoost-based model predicting congestion levels (Low, Medium, High).
- **Route Optimization**: Dijkstra-powered engine that calculates the fastest path using AI-predicted travel times.
- **Premium Dashboard**: Futuristic, dark-mode UI with glassmorphism and smooth animations.

## 🛠️ Tech Stack
- **Backend**: Python, FastAPI, XGBoost, Pandas, NumPy.
- **Frontend**: React (Vite), Leaflet, Framer Motion, Lucide Icons.
- **ML**: XGBoost Regressor for time-series speed prediction.

## 📥 Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+

### Setup & Run
1. **Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python train_baseline.py  # Train the initial model
   python main.py            # Start FastAPI on port 8000
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev               # Start React dev server
   ```

3. **Visit**: [http://localhost:5173/](http://localhost:5173/)

## 🧠 AI Insights
The system uses a 15-minute window for predictions. The XGBoost model is trained on simulated historical patterns (rush hours, weekends, weather) to provide "look-ahead" optimizations that static GPS systems might miss.

---
*Created for ASEAN AI Hackathon 2026 - Da Nang, Vietnam.*
