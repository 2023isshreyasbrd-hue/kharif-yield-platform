import joblib
import pandas as pd
import json
import os

def predict_yield(input_data, models_dir="models"):
    """
    Predicts the yield for given input_data (dict) using all trained models.
    Returns the predictions and identifies the best model from metrics.
    """
    try:
        # Load models
        ridge_model = joblib.load(os.path.join(models_dir, 'ridge_model.joblib'))
        lasso_model = joblib.load(os.path.join(models_dir, 'lasso_model.joblib'))
        elasticnet_model = joblib.load(os.path.join(models_dir, 'elasticnet_model.joblib'))
        
        # Load metrics to find best model
        with open(os.path.join(models_dir, 'metrics.json'), 'r') as f:
            metrics = json.load(f)
            
        best_model_name = metrics.get('best_model', 'Ridge')
        
    except FileNotFoundError:
        return {"error": "Models not trained yet. Please train the models first."}

    # Convert input dict to DataFrame
    df_input = pd.DataFrame([input_data])
    
    # Required columns for model
    # ['District', 'Crop', 'Year', 'Area_Sown', 'Rainfall', 'Historical_Production']
    
    predictions = {
        'Ridge': round(float(ridge_model.predict(df_input)[0]), 2),
        'Lasso': round(float(lasso_model.predict(df_input)[0]), 2),
        'ElasticNet': round(float(elasticnet_model.predict(df_input)[0]), 2)
    }
    
    # Simulate a confidence score based on R2 of the best model for this crop type
    # If crop_wise metric isn't available, fallback to overall R2
    crop = input_data.get('Crop')
    confidence = 0.85 # default
    
    if crop in metrics.get('crop_wise', {}).get(best_model_name, {}):
        r2 = metrics['crop_wise'][best_model_name][crop].get('R2', 0.85)
        confidence = max(0.5, min(0.99, r2))
    elif best_model_name in metrics.get('overall', {}):
        r2 = metrics['overall'][best_model_name].get('R2', 0.85)
        confidence = max(0.5, min(0.99, r2))

    return {
        "predictions": predictions,
        "best_model": best_model_name,
        "best_prediction": predictions[best_model_name],
        "confidence_score": round(confidence * 100, 2)
    }
