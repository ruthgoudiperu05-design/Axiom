import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Menu, X, LogOut, Hexagon, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthService } from '../services/api';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setCurrentUser(AuthService.getCurrentUser());
  }, [location]);

  const handleLogout = () => {
    AuthService.logout();
    setCurrentUser(null);
    navigate('/');
  };

  const navLinks = currentUser ? [
    { name: 'User', path: '/user' },
    { name: 'Verify', path: '/verify' },
  ] : [];

  return (
    <nav className="fixed w-full z-50 glass-panel border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="relative bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-all border border-primary/20 shadow-[0_0_15px_rgba(236,72,153,0.2)]">
              <Hexagon className="h-8 w-8 text-primary drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
              <Zap className="h-4 w-4 text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_5px_rgba(255,255,255,1)]" />
            </div>
            <span className="text-2xl font-black tracking-[0.1em] text-textPrimary uppercase ml-1">Ax<span className="text-primary">iom</span></span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location.pathname === link.path ? 'text-primary' : 'text-textSecondary'
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            <div className="flex items-center space-x-4">
              {currentUser?.role === 'admin' && (
                  <Link to="/admin" className={`text-sm font-medium transition-colors hover:text-primary ${
                    location.pathname === '/admin' ? 'text-primary' : 'text-textSecondary'
                  }`}>Admin Panel</Link>
              )}
              
              {currentUser ? (
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm font-medium text-danger hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              ) : (
                <Link to="/login" className="btn-primary py-2 px-4 text-sm font-bold flex items-center gap-2">
                  <User className="w-4 h-4" /> Sign In
                </Link>
              )}
            </div>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-textSecondary hover:text-textPrimary pb-1">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden glass-panel border-b border-gray-800"
          >
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                   onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2 rounded-md text-base font-medium ${
                    location.pathname === link.path ? 'text-primary bg-primary/10' : 'text-textSecondary hover:text-textPrimary hover:bg-surfaceHighlight'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              {currentUser?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHighlight"
                  >
                    Admin Panel
                  </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
