import { useState, useEffect } from 'react';
import { api } from '../config';
import { Activity, Database, CheckCircle, AlertCircle, BarChart3, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4"
  >
    <div className={`p-4 rounded-xl ${color}`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const [health, setHealth] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [healthRes, metricsRes] = await Promise.all([
          api.get('/health'),
          api.get('/metrics').catch(() => ({ data: null }))
        ]);
        setHealth(healthRes.data);
        setMetrics(metricsRes.data);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // Poll health status every 5 seconds if training
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-agri-600"></div>
      </div>
    );
  }

  const bestModel = metrics?.best_model || 'N/A';
  const overallR2 = metrics?.overall?.[bestModel]?.R2 || 0;
  
  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Overview of your machine learning models and API status.</p>
        </div>
        
        {/* API Status Badge */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${health?.status === 'ok' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {health?.status === 'ok' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span className="font-medium text-sm">API {health?.status === 'ok' ? 'Online' : 'Offline'}</span>
        </div>
      </header>

      {/* Training Status Alert */}
      {health?.training_status?.is_training && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-blue-50 border border-blue-200 text-blue-800 px-6 py-4 rounded-xl flex items-center gap-3"
        >
          <Activity className="animate-pulse" />
          <div>
            <h4 className="font-semibold">Model Training in Progress</h4>
            <p className="text-sm text-blue-600">{health.training_status.message}</p>
          </div>
        </motion.div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Best Model" 
          value={bestModel} 
          icon={Activity} 
          color="bg-purple-100 text-purple-600"
          delay={0.1}
        />
        <StatCard 
          title="Overall R² Score" 
          value={(overallR2 * 100).toFixed(1) + '%'} 
          icon={BarChart3} 
          color="bg-agri-100 text-agri-600"
          delay={0.2}
        />
        <StatCard 
          title="Dataset Status" 
          value="Loaded" 
          icon={Database} 
          color="bg-blue-100 text-blue-600"
          delay={0.3}
        />
        <StatCard 
          title="Models Evaluated" 
          value="3" 
          icon={CheckCircle} 
          color="bg-orange-100 text-orange-600"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Model Summary Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Model Summary</h3>
          {metrics ? (
            <div className="space-y-4">
              {['Ridge', 'Lasso', 'ElasticNet'].map((model) => (
                <div key={model} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="font-medium text-slate-700">{model}</div>
                  <div className="flex gap-4 text-sm">
                    <span className="text-slate-500">RMSE: <span className="font-semibold text-slate-700">{metrics.overall[model]?.RMSE || '-'}</span></span>
                    <span className="text-slate-500">R²: <span className="font-semibold text-slate-700">{metrics.overall[model]?.R2 || '-'}</span></span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">No metrics available. Please wait for training to complete.</div>
          )}
        </div>

        {/* Feature Importance Overview */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Top Feature Influencers</h3>
            <div className="p-2 bg-agri-50 text-agri-600 rounded-xl">
              <TrendingUp size={20} />
            </div>
          </div>
          {metrics?.feature_importance ? (
            <div className="space-y-5">
              {Object.entries(metrics.feature_importance).slice(0, 5).map(([feature, importance], idx) => {
                const clean = feature.replace('cat__', '').replace('num__', '');
                const isCat = clean.includes('_');
                const [category, val] = isCat ? clean.split('_') : [clean, ''];
                
                return (
                <div key={feature} className="group">
                  <div className="flex justify-between items-end mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-300 w-4 text-center">{idx + 1}</span>
                      {isCat ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded uppercase tracking-wider">{category}</span>
                          <span className="text-sm text-slate-700 font-semibold">{val.replace(/_/g, ' ')}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-slate-700 font-semibold">{clean.replace(/_/g, ' ')}</span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-agri-700 bg-agri-50 px-2 py-1 rounded-md border border-agri-100">{importance.toFixed(3)}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(importance / Object.values(metrics.feature_importance)[0]) * 100}%` }}
                      transition={{ duration: 1, delay: idx * 0.1, ease: "easeOut" }}
                      className="bg-gradient-to-r from-agri-400 to-agri-600 h-full rounded-full" 
                    ></motion.div>
                  </div>
                </div>
              )})}
            </div>
          ) : (
             <div className="text-center py-12 text-slate-500 flex flex-col items-center justify-center gap-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
               <BarChart3 className="text-slate-300" size={32} />
               <span className="text-sm font-medium">Metrics not available</span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
