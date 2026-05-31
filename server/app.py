from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import pandas as pd
from ml.train import train_models
from ml.predict import predict_yield
import threading

app = Flask(__name__)
CORS(app)

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
UPLOADS_DIR = os.path.join(BASE_DIR, 'uploads')
MODELS_DIR = os.path.join(BASE_DIR, 'models')

DEFAULT_DATASET = os.path.join(DATA_DIR, 'kharif_yield_dataset.csv')
ACTIVE_DATASET = DEFAULT_DATASET

os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)

# Training status tracking
training_status = {"is_training": False, "message": "Idle"}

def background_train(dataset_path):
    global training_status
    training_status["is_training"] = True
    training_status["message"] = "Training in progress..."
    try:
        train_models(data_path=dataset_path, save_dir=MODELS_DIR)
        training_status["message"] = "Training completed successfully."
    except Exception as e:
        training_status["message"] = f"Training failed: {str(e)}"
    finally:
        training_status["is_training"] = False

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "training_status": training_status})

@app.route('/train', methods=['POST'])
def train():
    global ACTIVE_DATASET
    if training_status["is_training"]:
        return jsonify({"error": "Training is already in progress"}), 400
    
    # Start training in background
    thread = threading.Thread(target=background_train, args=(ACTIVE_DATASET,))
    thread.start()
    
    return jsonify({"message": "Training started in the background", "dataset": ACTIVE_DATASET})

@app.route('/metrics', methods=['GET'])
def get_metrics():
    metrics_path = os.path.join(MODELS_DIR, 'metrics.json')
    if not os.path.exists(metrics_path):
        return jsonify({"error": "Models not trained yet"}), 404
        
    with open(metrics_path, 'r') as f:
        metrics = json.load(f)
    return jsonify(metrics)

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    if not data:
        return jsonify({"error": "No input data provided"}), 400
        
    required_keys = ['District', 'Crop', 'Year', 'Area_Sown', 'Rainfall', 'Historical_Production']
    for key in required_keys:
        if key not in data:
            return jsonify({"error": f"Missing required parameter: {key}"}), 400
            
    result = predict_yield(data, models_dir=MODELS_DIR)
    
    if "error" in result:
        return jsonify(result), 400
        
    return jsonify(result)

@app.route('/upload', methods=['POST'])
def upload_dataset():
    global ACTIVE_DATASET
    
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if not file.filename.endswith('.csv'):
        return jsonify({"error": "File must be a CSV"}), 400
        
    filepath = os.path.join(UPLOADS_DIR, file.filename)
    file.save(filepath)
    
    # Validate columns
    try:
        df = pd.read_csv(filepath)
        required_cols = ['District', 'Crop', 'Year', 'Area_Sown', 'Rainfall', 'Historical_Production', 'Yield']
        missing_cols = [col for col in required_cols if col not in df.columns]
        
        if missing_cols:
            os.remove(filepath)
            return jsonify({"error": f"Missing required columns: {', '.join(missing_cols)}"}), 400
            
    except Exception as e:
        os.remove(filepath)
        return jsonify({"error": f"Invalid CSV file: {str(e)}"}), 400
        
    # Set as active dataset and trigger training
    ACTIVE_DATASET = filepath
    
    if training_status["is_training"]:
        return jsonify({"message": "File uploaded successfully. A training process is already running."})
        
    thread = threading.Thread(target=background_train, args=(ACTIVE_DATASET,))
    thread.start()
    
    return jsonify({
        "message": "File uploaded and validated successfully. Retraining started.",
        "dataset": ACTIVE_DATASET
    })

if __name__ == '__main__':
    # Optionally trigger initial training if no models exist
    if not os.path.exists(os.path.join(MODELS_DIR, 'metrics.json')):
        print("No existing models found. Initiating background training with default dataset...")
        thread = threading.Thread(target=background_train, args=(DEFAULT_DATASET,))
        thread.start()
        
    app.run(debug=True, port=5000)
