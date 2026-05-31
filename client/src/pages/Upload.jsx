import { useState, useCallback } from 'react';
import { api } from '../config';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, validating, success, error
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setStatus('idle');
        setMessage('');
      } else {
        setStatus('error');
        setMessage('Please select a valid CSV file.');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    setMessage('Uploading dataset...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setStatus('success');
      setMessage(res.data.message);
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.error || 'Failed to upload dataset.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Custom Dataset Upload</h1>
        <p className="text-slate-500 mt-1">Upload your own Kharif crop data to retrain the predictive models.</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        
        {/* Dataset Requirements */}
        <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
            <FileText size={18} className="text-slate-500" />
            Required Columns (CSV)
          </h3>
          <div className="flex flex-wrap gap-2">
            {['District', 'Crop', 'Year', 'Area_Sown', 'Rainfall', 'Historical_Production', 'Yield'].map(col => (
              <span key={col} className="px-3 py-1 bg-white border border-slate-200 rounded-md text-sm text-slate-600 font-mono">
                {col}
              </span>
            ))}
          </div>
          <p className="text-sm text-slate-500 mt-3 flex items-center gap-1">
            <AlertCircle size={14} /> Models will automatically retrain upon successful validation.
          </p>
        </div>

        {/* Upload Area */}
        <div 
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
            file ? 'border-agri-500 bg-agri-50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
          }`}
        >
          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileChange} 
            className="hidden" 
            id="file-upload" 
          />
          <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center">
            {file ? (
              <>
                <FileText size={48} className="text-agri-600 mb-4" />
                <h3 className="text-lg font-semibold text-slate-800">{file.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <button type="button" className="mt-4 text-agri-600 font-medium hover:underline text-sm">
                  Choose a different file
                </button>
              </>
            ) : (
              <>
                <UploadCloud size={48} className="text-slate-400 mb-4" />
                <h3 className="text-lg font-semibold text-slate-800">Click to upload CSV</h3>
                <p className="text-sm text-slate-500 mt-1">or drag and drop here</p>
              </>
            )}
          </label>
        </div>

        {/* Action Button */}
        {file && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex justify-end"
          >
            <button
              onClick={handleUpload}
              disabled={status === 'uploading'}
              className="bg-agri-600 hover:bg-agri-700 text-white font-semibold py-3 px-8 rounded-xl shadow-md shadow-agri-500/30 flex items-center gap-2 disabled:opacity-70 transition-all"
            >
              {status === 'uploading' ? (
                <><RefreshCw size={20} className="animate-spin" /> Processing...</>
              ) : (
                <><UploadCloud size={20} /> Upload & Retrain</>
              )}
            </button>
          </motion.div>
        )}

        {/* Status Messages */}
        <AnimatePresence>
          {status === 'success' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-center gap-3 overflow-hidden"
            >
              <CheckCircle2 className="flex-shrink-0" />
              <span>{message}</span>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 p-4 bg-red-50 text-red-800 border border-red-200 rounded-xl flex items-center gap-3 overflow-hidden"
            >
              <AlertCircle className="flex-shrink-0" />
              <span>{message}</span>
            </motion.div>
          )}
        </AnimatePresence>
        
      </div>
    </div>
  );
};

export default Upload;
