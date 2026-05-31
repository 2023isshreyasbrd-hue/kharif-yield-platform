import { useState, useEffect } from 'react';
import { api } from '../config';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const Analytics = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await api.get('/metrics');
        setMetrics(res.data);
      } catch (error) {
        console.error("Failed to fetch metrics", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-agri-600"></div>
      </div>
    );
  }

  if (!metrics) {
    return <div className="text-center py-20 text-slate-500 text-lg">No metrics available. Please train models first.</div>;
  }

  // Format data for Model Comparison Chart
  const modelComparisonData = ['Ridge', 'Lasso', 'ElasticNet'].map(model => ({
    name: model,
    RMSE: metrics.overall[model]?.RMSE || 0,
    MAE: metrics.overall[model]?.MAE || 0,
  }));

  // Format data for R2 Radar Chart
  const r2Data = ['Ridge', 'Lasso', 'ElasticNet'].map(model => ({
    subject: model,
    A: (metrics.overall[model]?.R2 || 0) * 100,
    fullMark: 100,
  }));

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-500 mt-1">Deep dive into model performance and insights.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Model Error Comparison */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Error Metrics Comparison</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelComparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <RechartsTooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                <Bar dataKey="RMSE" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="MAE" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* R2 Score Radar */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">R² Score Performance (%)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={r2Data}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{fill: '#475569', fontSize: 14, fontWeight: 500}} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{fill: '#94a3b8'}} />
                <Radar name="R² Score" dataKey="A" stroke="#22c55e" fill="#22c55e" fillOpacity={0.4} />
                <RechartsTooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Feature Importance */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Global Feature Importance</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Object.entries(metrics.feature_importance || {}).slice(0, 10).map(([feature, importance], idx) => {
              const cleanFeature = feature.replace('cat__', '').replace('num__', '');
              // Colors based on index
              const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-orange-500', 'bg-teal-500', 'bg-pink-500'];
              const color = colors[idx % colors.length];
              
              return (
                <div key={feature} className="p-4 rounded-xl border border-slate-100 bg-slate-50 relative overflow-hidden group">
                  <div className={`absolute top-0 left-0 w-1 h-full ${color}`}></div>
                  <div className="text-sm text-slate-500 mb-2 truncate" title={cleanFeature}>{cleanFeature}</div>
                  <div className="text-2xl font-bold text-slate-800">{importance.toFixed(3)}</div>
                  <div className="mt-2 w-full bg-slate-200 rounded-full h-1.5">
                    <div className={`${color} h-1.5 rounded-full`} style={{ width: `${(importance / Object.values(metrics.feature_importance)[0]) * 100}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
