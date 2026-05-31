# 🌾 Region-Wise Kharif Yield Prediction via Regression

A production-ready full-stack AI/ML web application that predicts district-level Kharif crop yield (tonnes/hectare) using Machine Learning regression models (Ridge, Lasso, ElasticNet). 

The platform features a visually stunning, premium agriculture-tech themed UI with a glassmorphism design system.

---

## 🏗 Architecture

The platform uses a decoupled client-server architecture:

- **Frontend (Client):** React.js + Vite, Tailwind CSS, Framer Motion (for animations), Recharts (for data visualization), and React Router.
- **Backend (Server):** Flask, Scikit-learn, Pandas, NumPy, Joblib.
- **Machine Learning Pipeline:** Implements `Pipeline` and `ColumnTransformer` with `GridSearchCV` to train Ridge, Lasso, and ElasticNet regression models. The best model is automatically selected based on R² score.

### Directory Structure

```
.
├── client/                 # Frontend React Application
│   ├── src/                # React Source Code
│   │   ├── components/     # Reusable UI Components
│   │   ├── pages/          # Application Pages (Dashboard, Predict, Analytics, Upload)
│   │   ├── config.js       # API Configuration
│   │   └── App.jsx         # Routing Configuration
│   ├── tailwind.config.js  # Tailwind CSS Configuration
│   └── package.json        # Frontend Dependencies
├── server/                 # Backend Flask Application
│   ├── data/               # Default Dataset Directory
│   ├── models/             # Serialized ML Models (Joblib) and Metrics
│   ├── scripts/            # Synthetic Data Generation Script
│   ├── uploads/            # Temporary storage for custom datasets
│   ├── ml/                 # ML Pipeline Logic (Train & Predict)
│   ├── app.py              # Flask API Entrypoint
│   └── requirements.txt    # Backend Dependencies
├── docker-compose.yml      # Docker Orchestration Configuration
└── README.md               # This File
```

---

## 🚀 Getting Started

### Method 1: Using Docker (Recommended)

1. Ensure Docker and Docker Compose are installed on your machine.
2. In the project root, run:
   ```bash
   docker-compose up --build
   ```
3. The frontend will be available at `http://localhost:80`.
4. The backend will be available at `http://localhost:5000`.

### Method 2: Manual Setup

#### 1. Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Generate the synthetic dataset (if starting fresh):
   ```bash
   python scripts/generate_data.py
   ```
5. Start the Flask server:
   ```bash
   flask run --port=5000
   ```
   *Note: On first start, it will automatically train models in the background using the generated dataset.*

#### 2. Frontend Setup

1. Open a new terminal and navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

---

## 🔌 API Documentation

| Endpoint | Method | Description |
|---|---|---|
| `/health` | GET | Check API status and training progress. |
| `/train` | POST | Manually trigger model training on the active dataset in the background. |
| `/predict` | POST | Takes JSON with `District`, `Crop`, `Year`, `Area_Sown`, `Rainfall`, `Historical_Production` and returns predicted yield. |
| `/metrics` | GET | Returns RMSE, MAE, R², best model details, and feature importance. |
| `/upload` | POST | Accepts a custom CSV dataset upload, validates it, and triggers retraining. |

---

## 🛠 Machine Learning Workflow

1. **Data Ingestion:** Loads dataset (default or uploaded CSV).
2. **Preprocessing:** Uses `ColumnTransformer` to apply `StandardScaler` to numeric features (Year, Area Sown, Rainfall, Historical Production) and `OneHotEncoder` to categorical features (District, Crop).
3. **Training & Tuning:** Uses `GridSearchCV` to find the best hyperparameters for Ridge, Lasso, and ElasticNet models.
4. **Evaluation:** Calculates RMSE, MAE, and R² scores. The model with the highest R² is selected as the `best_model`.
5. **Serialization:** Pipelines and preprocessors are saved using `joblib` in the `models/` directory for fast inference.

---

## 🔮 Future Scope

- **SHAP Explainability:** Integrate SHAP to explain individual predictions visually.
- **Geospatial Maps:** Add choropleth maps to visualize yield differences across districts.
- **Crop Recommendation:** Extend the model to recommend crops based on expected yield and current weather forecasts.
