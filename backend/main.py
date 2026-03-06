from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import numpy as np
import pickle
import os
from datetime import datetime
from typing import List, Optional

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Smart City AI Traffic Prediction")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global paths
MODEL_PATH = "models/traffic_model.pkl"
TRAINED_MODEL = None

def load_model():
    global TRAINED_MODEL
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, 'rb') as f:
            TRAINED_MODEL = pickle.load(f)
        print("Model loaded.")
    else:
        print("Model not found. Please train the model first.")

@app.on_event("startup")
def startup_event():
    load_model()

class TrafficRequest(BaseModel):
    timestamp: datetime
    road_id: str

class TrafficResponse(BaseModel):
    road_id: str
    predicted_speed: float
    congestion_level: str # 'low', 'medium', 'high'

@app.post("/predict", response_model=TrafficResponse)
def predict_traffic(request: TrafficRequest):
    if TRAINED_MODEL is None:
        raise HTTPException(status_code=500, detail="XGBoost model is not loaded.")
    
    # Simple feature extraction
    hour = request.timestamp.hour
    day_of_week = request.timestamp.weekday()
    is_weekend = day_of_week >= 5
    
    # Input for model
    X = pd.DataFrame([[hour, day_of_week, is_weekend]], columns=['hour', 'day_of_week', 'is_weekend'])
    prediction = TRAINED_MODEL.predict(X)[0]
    
    # Determine congestion level
    if prediction > 45:
        level = "low"
    elif 25 < prediction <= 45:
        level = "medium"
    else:
        level = "high"
        
    return TrafficResponse(
        road_id=request.road_id,
        predicted_speed=float(prediction),
        congestion_level=level
    )

# Placeholder for route optimization
class OptimizationRequest(BaseModel):
    origin: List[float] # [lat, lng]
    destination: List[float]
    
import heapq

# Mock graph for Dijkstra: { "node_A": { "node_B": weight, "node_C": weight }, ... }
# Weight is "travel_time" influenced by congestion
CITY_GRAPH = {
    "A": {"B": 5, "C": 10},
    "B": {"A": 5, "D": 2, "E": 8},
    "C": {"A": 10, "F": 3},
    "D": {"B": 2, "E": 6},
    "E": {"B": 8, "D": 6, "G": 4},
    "F": {"C": 3, "G": 7},
    "G": {"E": 4, "F": 7}
}

# Mock coordinates for each node
NODE_COORDS = {
    "A": [1.3521, 103.8198],
    "B": [1.3530, 103.8210],
    "C": [1.3510, 103.8205],
    "D": [1.3540, 103.8220],
    "E": [1.3535, 103.8235],
    "F": [1.3505, 103.8215],
    "G": [1.3525, 103.8250]
}

def dijkstra(graph, start, end):
    queue = [(0, start, [])]
    visited = set()
    while queue:
        (cost, node, path) = heapq.heappop(queue)
        if node in visited:
            continue
        visited.add(node)
        path = path + [node]
        if node == end:
            return (cost, path)
        for next_node, weight in graph.get(node, {}).items():
            if next_node not in visited:
                # Add congestion factor (random mock for this example)
                # In a real system, this would use prediction(next_node, timestamp)
                congestion_factor = np.random.uniform(1.0, 3.0) 
                heapq.heappush(queue, (cost + weight * congestion_factor, next_node, path))
    return float("inf"), []

@app.post("/optimize")
def optimize_route(request: OptimizationRequest):
    # Dummy origin and destination for nodes
    origin_node = "A"
    dest_node = "G"
    
    cost, path = dijkstra(CITY_GRAPH, origin_node, dest_node)
    
    if path:
        route_coords = [NODE_COORDS[node] for node in path]
        return {
            "status": "success",
            "route": route_coords,
            "estimated_time_minutes": round(cost, 2),
            "optimized_reason": "AI predicted high congestion on alternative routes via Node B-E"
        }
    else:
        raise HTTPException(status_code=404, detail="No route found between selected nodes.")

@app.get("/realtime_stats")
def realtime_stats():
    # Return a mock of current city status
    num_roads = 50
    statuses = ["smooth", "heavy", "congested"]
    roads_data = []
    for i in range(num_roads):
        roads_data.append({
            "id": f"road_{i}",
            "lat": 1.3521 + np.random.normal(0, 0.01),
            "lng": 103.8198 + np.random.normal(0, 0.01),
            "status": np.random.choice(statuses, p=[0.7, 0.2, 0.1]),
            "speed": float(60 + np.random.normal(0, 10))
        })
    return {
        "city": "Singapore (Mock)",
        "timestamp": datetime.now(),
        "roads": roads_data
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
