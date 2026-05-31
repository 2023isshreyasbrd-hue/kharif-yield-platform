import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutDashboard, LineChart, Upload as UploadIcon, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
  const location = useLocation();

  const links = [
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/predict', name: 'Predict Yield', icon: Leaf },
    { path: '/analytics', name: 'Analytics', icon: LineChart },
    { path: '/upload', name: 'Upload Data', icon: UploadIcon },
  ];

  return (
    <div className="w-64 bg-white/80 backdrop-blur-md border-r border-slate-200 h-screen fixed left-0 top-0 flex flex-col shadow-sm">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-agri-500 p-2 rounded-lg text-white">
          <Leaf size={24} />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-agri-600 to-agri-400 bg-clip-text text-transparent">
          AgriPredict
        </span>
      </div>

      <nav className="flex-1 px-4 mt-6 space-y-2">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          const Icon = link.icon;

          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative ${
                isActive
                  ? 'text-agri-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-agri-600'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav"
                  className="absolute inset-0 bg-agri-100/50 rounded-xl"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon size={20} className="relative z-10" />
              <span className="relative z-10">{link.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 transition-colors"
        >
          <Home size={20} />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;
