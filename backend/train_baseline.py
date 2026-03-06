import pandas as pd
import numpy as np
import xgboost as xgb
import pickle
import os
from datetime import datetime, timedelta

def generate_dummy_data(n_samples=1000, n_roads=10):
    roads = [f"road_{i}" for i in range(n_roads)]
    data = []
    base_time = datetime(2026, 3, 1, 0, 0)
    
    for i in range(n_samples):
        timestamp = base_time + timedelta(minutes=15 * i)
        for road in roads:
            # Simple congestion pattern based on hour and day
            hour = timestamp.hour
            day_of_week = timestamp.weekday()
            
            # Base speed
            speed = 60 + np.random.normal(0, 5)
            
            # Rush hour peaks: 7-9 AM, 4-7 PM
            if 7 <= hour <= 9 or 16 <= hour <= 19:
                speed -= 25 + np.random.normal(0, 10)
            
            # Weekend reduction
            if day_of_week >= 5:
                speed += 5
            
            speed = max(5, speed) # Min speed
            
            data.append({
                "timestamp": timestamp,
                "road_id": road,
                "hour": hour,
                "day_of_week": day_of_week,
                "traffic_speed": speed
            })
            
    df = pd.DataFrame(data)
    return df

def train_model(df):
    # Feature engineering for dummy model
    df['is_weekend'] = df['day_of_week'] >= 5
    
    # Simple features: hour, day, is_weekend
    X = df[['hour', 'day_of_week', 'is_weekend']]
    y = df['traffic_speed']
    
    model = xgb.XGBRegressor(n_estimators=100, learning_rate=0.1, max_depth=5)
    model.fit(X, y)
    
    if not os.path.exists('models'):
        os.makedirs('models')
        
    with open('models/traffic_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    
    print("Model trained and saved to models/traffic_model.pkl")

if __name__ == "__main__":
    print("Generating dummy data...")
    df = generate_dummy_data()
    print("Training baseline XGBoost model...")
    train_model(df)
    print("Done!")
