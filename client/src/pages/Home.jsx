import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, CloudRain, Sprout, ShieldCheck } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-white/40 shadow-xl hover:-translate-y-2 transition-transform duration-300"
  >
    <div className="w-12 h-12 rounded-xl bg-agri-100 flex items-center justify-center text-agri-600 mb-4">
      <Icon size={24} />
    </div>
    <h3 className="text-xl font-semibold mb-2 text-slate-800">{title}</h3>
    <p className="text-slate-600">{description}</p>
  </motion.div>
);

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans">
      {/* Abstract Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-agri-300/20 blur-3xl mix-blend-multiply animate-blob" />
      <div className="absolute top-[20%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-emerald-300/20 blur-3xl mix-blend-multiply animate-blob animation-delay-2000" />
      <div className="absolute bottom-[-20%] left-[20%] w-[60vw] h-[60vw] rounded-full bg-green-200/20 blur-3xl mix-blend-multiply animate-blob animation-delay-4000" />

      {/* Navigation */}
      <nav className="relative z-10 px-8 py-6 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-2 text-2xl font-bold text-agri-800">
          <Sprout className="text-agri-600" />
          <span>AgriPredict</span>
        </div>
        <div className="flex gap-4">
          <Link to="/dashboard" className="px-6 py-2.5 rounded-full bg-white text-agri-700 font-semibold hover:bg-slate-50 transition-colors shadow-sm border border-slate-100">
            Login
          </Link>
          <Link to="/dashboard" className="px-6 py-2.5 rounded-full bg-agri-600 text-white font-semibold hover:bg-agri-700 transition-colors shadow-md shadow-agri-500/30">
            Open App
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-md border border-white/50 text-agri-700 text-sm font-medium mb-8"
          >
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-agri-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-agri-500"></span>
            </span>
            Powered by Advanced Machine Learning
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6"
          >
            Region-Wise <span className="text-transparent bg-clip-text bg-gradient-to-r from-agri-600 to-emerald-400">Kharif Yield</span> Prediction
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Harness the power of AI to forecast district-level crop yields with precision. Analyze rainfall, area sown, and historical data instantly.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <Link
              to="/predict"
              className="px-8 py-4 rounded-2xl bg-agri-600 text-white font-semibold text-lg hover:bg-agri-700 transition-all shadow-lg shadow-agri-500/30 flex items-center justify-center gap-2 group"
            >
              Start Predicting
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/dashboard"
              className="px-8 py-4 rounded-2xl bg-white text-slate-700 font-semibold text-lg hover:bg-slate-50 transition-all shadow-md border border-slate-200 flex items-center justify-center gap-2"
            >
              <BarChart3 size={20} />
              View Dashboard
            </Link>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
        >
          {[
            { label: 'Districts', value: '35+' },
            { label: 'Crops Supported', value: '11' },
            { label: 'Accuracy', value: '95%' },
            { label: 'Data Points', value: '1M+' },
          ].map((stat, i) => (
            <div key={i} className="text-center p-6 rounded-2xl bg-white/50 backdrop-blur-sm border border-white/20">
              <div className="text-3xl font-bold text-slate-800 mb-1">{stat.value}</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Features */}
        <div className="mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Smarter Agriculture with AI</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">Our models utilize Ridge, Lasso, and ElasticNet regression to provide the most accurate forecasts.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={CloudRain}
              title="Weather Integrated"
              description="Incorporates crucial rainfall metrics along with historical area sown data for precise modeling."
              delay={0.6}
            />
            <FeatureCard 
              icon={BarChart3}
              title="Multi-Model Comparison"
              description="Automatically evaluates Ridge, Lasso, and ElasticNet models to pick the best performer."
              delay={0.7}
            />
            <FeatureCard 
              icon={ShieldCheck}
              title="High Confidence"
              description="Detailed metrics (RMSE, MAE, R²) and confidence scores ensure trustworthy predictions."
              delay={0.8}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
