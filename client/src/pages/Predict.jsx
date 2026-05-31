import { useState } from 'react';
import { api } from '../config';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, RotateCcw, Target, ShieldCheck, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Predict = () => {
  const [formData, setFormData] = useState({
    District: 'Ahmednagar',
    Crop: 'Rice',
    Year: 2024,
    Area_Sown: '',
    Rainfall: '',
    Historical_Production: ''
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const districts = ['Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed', 'Bhandara', 'Buldhana', 'Chandrapur', 'Dhule', 'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur', 'Latur', 'Mumbai', 'Nagpur', 'Nanded', 'Nandurbar', 'Nashik', 'Osmanabad', 'Palghar', 'Parbhani', 'Pune', 'Raigad', 'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur', 'Thane', 'Wardha', 'Washim', 'Yavatmal'];
  const crops = ['Rice', 'Maize', 'Jowar', 'Bajra', 'Tur', 'Moong', 'Urad', 'Groundnut', 'Soybean', 'Cotton', 'Sugarcane'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = {
        ...formData,
        Year: parseInt(formData.Year),
        Area_Sown: parseFloat(formData.Area_Sown),
        Rainfall: parseFloat(formData.Rainfall),
        Historical_Production: parseFloat(formData.Historical_Production)
      };
      
      const res = await api.post('/predict', payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed. Make sure models are trained.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      District: 'Ahmednagar',
      Crop: 'Rice',
      Year: 2024,
      Area_Sown: '',
      Rainfall: '',
      Historical_Production: ''
    });
    setResult(null);
    setError(null);
  };

  const handleExportPDF = () => {
    if (!result) return;
    
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text("Yield Prediction Report", 14, 22);
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    autoTable(doc, {
      startY: 40,
      head: [['Parameter', 'Value']],
      body: [
        ['District', formData.District],
        ['Crop', formData.Crop],
        ['Year', formData.Year.toString()],
        ['Rainfall (mm)', formData.Rainfall.toString()],
        ['Area Sown (hectares)', formData.Area_Sown.toString()],
        ['Historical Production (tonnes)', formData.Historical_Production.toString()],
      ],
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] }
    });
    
    const finalY = doc.lastAutoTable.finalY || 40;
    
    autoTable(doc, {
      startY: finalY + 15,
      head: [['Prediction Results', '']],
      body: [
        ['Estimated Yield', `${result.best_prediction} t/ha`],
        ['Best Model Used', result.best_model],
        ['Confidence Score', `${result.confidence_score}%`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [4, 120, 87] }
    });
    
    doc.save(`Yield_Prediction_${formData.District}_${formData.Crop}_${formData.Year}.pdf`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Yield Prediction</h1>
        <p className="text-slate-500 mt-1">Enter crop parameters to forecast yield using our AI models.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-7 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-agri-50 rounded-bl-full -z-0 opacity-50"></div>
          
          <form onSubmit={handlePredict} className="relative z-10 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Crop</label>
                <select name="Crop" value={formData.Crop} onChange={handleChange} className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:border-agri-500 outline-none transition-all bg-slate-50">
                  {crops.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">District</label>
                <select name="District" value={formData.District} onChange={handleChange} className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:border-agri-500 outline-none transition-all bg-slate-50">
                  {districts.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Year</label>
                <input type="number" name="Year" value={formData.Year} onChange={handleChange} required min="2000" max="2100" className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:border-agri-500 outline-none transition-all bg-slate-50" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Rainfall (mm)</label>
                <input type="number" step="0.01" name="Rainfall" value={formData.Rainfall} onChange={handleChange} required placeholder="e.g. 800" className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:border-agri-500 outline-none transition-all bg-slate-50" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Area Sown (hectares)</label>
                <input type="number" step="0.01" name="Area_Sown" value={formData.Area_Sown} onChange={handleChange} required placeholder="e.g. 50000" className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:border-agri-500 outline-none transition-all bg-slate-50" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Historical Production (tonnes)</label>
                <input type="number" step="0.01" name="Historical_Production" value={formData.Historical_Production} onChange={handleChange} required placeholder="e.g. 150000" className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-agri-500 focus:border-agri-500 outline-none transition-all bg-slate-50" />
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 bg-agri-600 hover:bg-agri-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-md shadow-agri-500/30 flex justify-center items-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Target size={20} /> Predict Yield
                  </>
                )}
              </button>
              <button 
                type="button" 
                onClick={resetForm}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-6 rounded-xl transition-all flex items-center gap-2"
              >
                <RotateCcw size={20} /> Reset
              </button>
            </div>
          </form>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-gradient-to-br from-agri-600 to-emerald-800 p-8 rounded-2xl shadow-xl text-white relative overflow-hidden"
              >
                {/* Decoration */}
                <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-6 text-agri-100">
                    <CheckCircle2 />
                    <span className="font-semibold tracking-wider uppercase text-sm">Prediction Complete</span>
                  </div>
                  
                  <div className="mb-8">
                    <p className="text-agri-100 mb-2">Estimated Yield</p>
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-5xl font-bold">{result.best_prediction}</h2>
                      <span className="text-xl text-agri-200">t/ha</span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between items-center pb-4 border-b border-white/20">
                      <span className="text-agri-100">Best Model</span>
                      <span className="font-semibold bg-white/20 px-3 py-1 rounded-full text-sm">{result.best_model}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-white/20">
                      <span className="text-agri-100">Confidence Score</span>
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={18} className="text-emerald-300" />
                        <span className="font-semibold">{result.confidence_score}%</span>
                      </div>
                    </div>
                  </div>

                  <button onClick={handleExportPDF} className="w-full bg-white text-agri-800 hover:bg-slate-50 font-semibold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg">
                    <Download size={20} /> Export Report PDF
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-8 text-center text-slate-500 bg-white/50"
              >
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                  <Target size={32} />
                </div>
                <h3 className="text-lg font-semibold text-slate-700 mb-2">Awaiting Input</h3>
                <p className="text-sm max-w-[250px]">Fill in the parameters and hit predict to see the forecasted crop yield.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Predict;
