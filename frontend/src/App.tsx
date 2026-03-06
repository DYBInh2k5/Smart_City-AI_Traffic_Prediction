import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Activity, Map as MapIcon, Navigation, AlertTriangle, Thermometer, Clock, Search, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

// Leaflet compatibility (fixes missing markers)
import L from 'leaflet';
import 'leaflet-defaulticon-compatibility';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';

const API_BASE = "http://localhost:8000";

// Mock graph for visualization
const MOCK_NODES = {
  "A": [1.3521, 103.8198],
  "B": [1.3530, 103.8210],
  "C": [1.3510, 103.8205],
  "D": [1.3540, 103.8220],
  "E": [1.3535, 103.8235],
  "F": [1.3505, 103.8215],
  "G": [1.3525, 103.8250]
};

const MOCK_EDGES = [
  ["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["D", "E"], ["E", "G"], ["F", "G"]
];

const App: React.FC = () => {
  const [realtimeData, setRealtimeData] = useState<any>(null);
  const [optimalRoute, setOptimalRoute] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showPredictionPanel, setShowPredictionPanel] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE}/realtime_stats`);
      setRealtimeData(res.data);
    } catch (err) {
      console.error("Backend not reachable. Ensure FastAPI is running.");
    }
  };

  const getOptimalRoute = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/optimize`, {
        origin: [1.3521, 103.8198],
        destination: [1.3525, 103.8250]
      });
      setOptimalRoute(res.data.route);
      setShowPredictionPanel(true);
    } catch (err) {
      console.error("Optimization error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'smooth': return '#00f2fe';
      case 'heavy': return '#f7971e';
      case 'congested': return '#ff416c';
      default: return '#00f2fe';
    }
  };

  return (
    <div className="dashboard-container">
      <motion.aside
        initial={{ x: -380 }}
        animate={{ x: 0 }}
        className="sidebar glass"
      >
        <div className="logo flex items-center gap-3">
          <Activity className="neon-blue" size={32} />
          <h1 className="text-2xl font-bold tracking-widest text-[#00f2fe]">SMART CITY AI</h1>
        </div>

        <div className="mt-8 flex flex-col gap-4">
          <div className="stats-card glass">
            <div className="flex items-center gap-2 opacity-60">
              <Clock size={16} />
              <span className="text-sm">Current Time</span>
            </div>
            <h2 className="text-xl font-mono">{new Date().toLocaleTimeString()}</h2>
          </div>

          <div className="stats-card glass">
            <div className="flex items-center gap-2 opacity-60">
              <MapIcon size={16} />
              <span className="text-sm">Active Monitoring</span>
            </div>
            <h2 className="text-xl font-mono">{realtimeData?.roads?.length || 50} Segments</h2>
          </div>

          <div className="stats-card glass">
            <div className="flex items-center justify-between">
              <span className="text-sm opacity-60 flex items-center gap-2"><Thermometer size={16} /> Congestion Index</span>
              <span className="neon-amber text-lg">42%</span>
            </div>
            <div className="w-full h-1 bg-white/10 mt-2 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-400 to-amber-500" style={{ width: '42%' }}></div>
            </div>
          </div>
        </div>

        <button
          onClick={getOptimalRoute}
          disabled={loading}
          className="btn-primary mt-auto flex items-center justify-center gap-2"
        >
          {loading ? <Activity className="animate-spin" /> : <Navigation size={20} />}
          AI OPTIMIZE ROUTE
        </button>

        <AnimatePresence>
          {showPredictionPanel && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="p-4 rounded-xl border border-cyan-500/20 bg-cyan-500/10 mt-4"
            >
              <div className="flex items-center gap-2 text-cyan-400 font-semibold mb-2">
                <Activity size={18} />
                AI Prediction Active
              </div>
              <p className="text-xs opacity-70 leading-relaxed">
                Optimized path avoids congested Node B (ETA -8 mins). Route calculation based on historical patterns and real-time feed.
              </p>
              <button
                onClick={() => setShowPredictionPanel(false)}
                className="text-[10px] mt-2 opacity-40 hover:opacity-100 uppercase tracking-widest"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      <main className="main-content">
        <MapContainer
          center={[1.3521, 103.8198]}
          zoom={15}
          zoomControl={false}
          scrollWheelZoom={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />

          {/* Dynamic traffic flow visualization */}
          {realtimeData?.roads?.map((road: any) => (
            <CircleMarker
              key={road.id}
              center={[road.lat, road.lng]}
              radius={3}
              pathOptions={{
                color: getStatusColor(road.status),
                fillColor: getStatusColor(road.status),
                fillOpacity: 0.6,
                weight: 1
              }}
            >
              <Popup className="glass">
                <div className="p-2">
                  <h4 className="font-bold">{road.id.toUpperCase()}</h4>
                  <p className="text-sm opacity-70">Speed: {road.speed.toFixed(1)} km/h</p>
                  <p className="text-sm opacity-70">Condition: {road.status}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Road Network Overlays */}
          {MOCK_EDGES.map((edge, i) => (
            <Polyline
              key={i}
              positions={[MOCK_NODES[edge[0]], MOCK_NODES[edge[1]]]}
              pathOptions={{ color: 'white', weight: 0.5, opacity: 0.2 }}
            />
          ))}

          {/* Optimized Route Visualization */}
          {optimalRoute && (
            <Polyline
              positions={optimalRoute}
              pathOptions={{
                color: '#00f2fe',
                weight: 5,
                opacity: 0.9,
                dashArray: '10, 10',
                className: 'route-animation'
              }}
            />
          )}
        </MapContainer>

        <div className="absolute bottom-10 right-10 z-[1001] glass p-4 rounded-2xl flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-[#00f2fe]" />
            <span className="text-sm opacity-70">Fluid Flow</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-[#f7971e]" />
            <span className="text-sm opacity-70">Moderate Density</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-[#ff416c]" />
            <span className="text-sm opacity-70">Congested</span>
          </div>
        </div>
      </main>

      <style>{`
        .route-animation {
            animation: dash 30s linear infinite;
        }
        @keyframes dash {
            to {
                stroke-dashoffset: -1000;
            }
        }
        .sidebar {
            background: linear-gradient(180deg, rgba(13, 17, 23, 0.95) 0%, rgba(13, 17, 23, 0.8) 100%);
        }
      `}</style>
    </div>
  );
}

export default App;
