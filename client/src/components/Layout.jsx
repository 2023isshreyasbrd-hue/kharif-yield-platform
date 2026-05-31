import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { motion } from 'framer-motion';

const Layout = () => {
  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800">
      <Sidebar />
      <div className="flex-1 ml-64 p-8 relative overflow-hidden">
        {/* Background decorations */}
        <div className="fixed top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-agri-200/30 blur-3xl mix-blend-multiply animate-blob pointer-events-none" />
        <div className="fixed bottom-[-10%] left-[20%] w-[30vw] h-[30vw] rounded-full bg-blue-200/20 blur-3xl mix-blend-multiply animate-blob animation-delay-2000 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="relative z-10 max-w-7xl mx-auto"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
};

export default Layout;
