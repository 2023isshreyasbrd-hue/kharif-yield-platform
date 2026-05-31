import pandas as pd
import numpy as np
import os
import random

# Ensure directories exist
os.makedirs(os.path.join(os.path.dirname(__file__), '../data'), exist_ok=True)
os.makedirs(os.path.join(os.path.dirname(__file__), '../uploads'), exist_ok=True)
os.makedirs(os.path.join(os.path.dirname(__file__), '../models'), exist_ok=True)

# Set random seed for reproducibility
np.random.seed(42)
random.seed(42)

# Define configurations
NUM_RECORDS = 5000
YEARS = list(range(2000, 2024))
CROPS = [
    'Rice', 'Maize', 'Jowar', 'Bajra', 'Tur', 'Moong', 'Urad', 
    'Groundnut', 'Soybean', 'Cotton', 'Sugarcane'
]
DISTRICTS = [
    'Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed', 'Bhandara', 
    'Buldhana', 'Chandrapur', 'Dhule', 'Gadchiroli', 'Gondia', 'Hingoli', 
    'Jalgaon', 'Jalna', 'Kolhapur', 'Latur', 'Mumbai', 'Nagpur', 'Nanded', 
    'Nandurbar', 'Nashik', 'Osmanabad', 'Palghar', 'Parbhani', 'Pune', 
    'Raigad', 'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur', 
    'Thane', 'Wardha', 'Washim', 'Yavatmal'
]

data = []

for _ in range(NUM_RECORDS):
    district = random.choice(DISTRICTS)
    crop = random.choice(CROPS)
    year = random.choice(YEARS)
    
    # Base multipliers per crop type
    if crop in ['Sugarcane']:
        base_area = np.random.uniform(1000, 50000)
        base_yield_multiplier = 70.0 # High yield in tonnes per hectare
        base_rainfall_req = 1500
    elif crop in ['Cotton']:
        base_area = np.random.uniform(5000, 100000)
        base_yield_multiplier = 2.5
        base_rainfall_req = 800
    elif crop in ['Rice']:
        base_area = np.random.uniform(10000, 150000)
        base_yield_multiplier = 4.0
        base_rainfall_req = 1200
    else:
        base_area = np.random.uniform(1000, 80000)
        base_yield_multiplier = 1.5
        base_rainfall_req = 600

    area_sown = round(base_area * np.random.uniform(0.8, 1.2), 2)
    rainfall = round(np.random.normal(base_rainfall_req, base_rainfall_req * 0.3), 2)
    
    # Yield calculation with some noise and relation to rainfall
    rainfall_factor = min(1.0, max(0.5, rainfall / base_rainfall_req))
    yield_tonnes_per_hec = base_yield_multiplier * rainfall_factor * np.random.uniform(0.85, 1.15)
    
    # Historical production (assume average yield over area, with some variance)
    historical_production = round(area_sown * yield_tonnes_per_hec * np.random.uniform(0.9, 1.1), 2)
    
    # Final yield for this year
    current_yield = round(yield_tonnes_per_hec, 2)
    
    data.append([
        district, crop, year, area_sown, rainfall, historical_production, current_yield
    ])

# Create DataFrame
df = pd.DataFrame(data, columns=[
    'District', 'Crop', 'Year', 'Area_Sown', 'Rainfall', 'Historical_Production', 'Yield'
])

# Save to CSV
output_path = os.path.join(os.path.dirname(__file__), '../data/kharif_yield_dataset.csv')
df.to_csv(output_path, index=False)

print(f"Generated synthetic dataset with {NUM_RECORDS} records at {output_path}")
