import pandas as pd
import numpy as np
import joblib
import os
import json
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import Ridge, Lasso, ElasticNet
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

def train_models(data_path="data/kharif_yield_dataset.csv", save_dir="models"):
    """
    Trains Ridge, Lasso, and ElasticNet models on the given dataset.
    Returns evaluation metrics.
    """
    print(f"Loading data from {data_path}...")
    try:
        df = pd.read_csv(data_path)
    except FileNotFoundError:
        return {"error": f"Dataset not found at {data_path}"}

    # Validate required columns
    required_cols = ['District', 'Crop', 'Year', 'Area_Sown', 'Rainfall', 'Historical_Production', 'Yield']
    missing_cols = [col for col in required_cols if col not in df.columns]
    if missing_cols:
        return {"error": f"Missing required columns: {', '.join(missing_cols)}"}

    X = df[['District', 'Crop', 'Year', 'Area_Sown', 'Rainfall', 'Historical_Production']]
    y = df['Yield']

    X_train, X_test, y_train, y_test, df_train, df_test = train_test_split(
        X, y, df, test_size=0.2, random_state=42
    )

    # Preprocessing pipeline
    numeric_features = ['Year', 'Area_Sown', 'Rainfall', 'Historical_Production']
    categorical_features = ['District', 'Crop']

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
        ])

    # Define models and their parameter grids
    models = {
        'Ridge': {
            'model': Ridge(),
            'params': {'regressor__alpha': [0.1, 1.0, 10.0]}
        },
        'Lasso': {
            'model': Lasso(max_iter=10000),
            'params': {'regressor__alpha': [0.01, 0.1, 1.0]}
        },
        'ElasticNet': {
            'model': ElasticNet(max_iter=10000),
            'params': {'regressor__alpha': [0.01, 0.1, 1.0], 'regressor__l1_ratio': [0.2, 0.5, 0.8]}
        }
    }

    best_models = {}
    metrics = {
        'overall': {},
        'crop_wise': {},
        'best_model': None,
        'feature_importance': {}
    }

    best_r2 = -float('inf')
    best_model_name = None

    os.makedirs(save_dir, exist_ok=True)

    for name, m_info in models.items():
        print(f"Training {name}...")
        pipeline = Pipeline(steps=[('preprocessor', preprocessor),
                                   ('regressor', m_info['model'])])
        
        grid = GridSearchCV(pipeline, m_info['params'], cv=3, scoring='r2', n_jobs=-1)
        grid.fit(X_train, y_train)
        
        best_pipeline = grid.best_estimator_
        best_models[name] = best_pipeline
        
        y_pred = best_pipeline.predict(X_test)
        
        rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
        mae = float(mean_absolute_error(y_test, y_pred))
        r2 = float(r2_score(y_test, y_pred))
        
        metrics['overall'][name] = {
            'RMSE': round(rmse, 4),
            'MAE': round(mae, 4),
            'R2': round(r2, 4),
            'best_params': grid.best_params_
        }

        # Crop-wise metrics
        metrics['crop_wise'][name] = {}
        for crop in df_test['Crop'].unique():
            mask = df_test['Crop'] == crop
            if sum(mask) > 0:
                y_test_crop = y_test[mask]
                y_pred_crop = y_pred[mask]
                metrics['crop_wise'][name][crop] = {
                    'RMSE': round(float(np.sqrt(mean_squared_error(y_test_crop, y_pred_crop))), 4),
                    'MAE': round(float(mean_absolute_error(y_test_crop, y_pred_crop)), 4),
                    'R2': round(float(r2_score(y_test_crop, y_pred_crop)), 4)
                }

        if r2 > best_r2:
            best_r2 = r2
            best_model_name = name

        # Save model
        joblib.dump(best_pipeline, os.path.join(save_dir, f'{name.lower()}_model.joblib'))

    metrics['best_model'] = best_model_name

    # Extract feature importance from the best model (if Ridge or Lasso or ElasticNet)
    best_pipeline = best_models[best_model_name]
    model = best_pipeline.named_steps['regressor']
    
    # Get feature names after one-hot encoding
    cat_encoder = best_pipeline.named_steps['preprocessor'].named_transformers_['cat']
    cat_features = cat_encoder.get_feature_names_out(categorical_features)
    all_features = numeric_features + list(cat_features)
    
    coefs = model.coef_
    
    # Aggregate importance
    imp_dict = {}
    for feat, coef in zip(all_features, coefs):
        imp_dict[feat] = abs(coef)
    
    # Sort and take top 15
    sorted_imp = sorted(imp_dict.items(), key=lambda item: item[1], reverse=True)[:15]
    metrics['feature_importance'] = {k: round(float(v), 4) for k, v in sorted_imp}

    # Save metrics
    with open(os.path.join(save_dir, 'metrics.json'), 'w') as f:
        json.dump(metrics, f, indent=4)

    # Save preprocessor separately just in case
    joblib.dump(preprocessor, os.path.join(save_dir, 'preprocessor.joblib'))

    print("Training complete!")
    return metrics

if __name__ == "__main__":
    train_models()
