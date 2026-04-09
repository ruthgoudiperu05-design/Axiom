import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowRight, ShieldCheck, Database, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const [certId, setCertId] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (certId.trim()) {
      // Navigate to verification, which will enforce login
      navigate(`/verify?id=${encodeURIComponent(certId.trim())}`);
    }
  };

  const features = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-primary" />,
      title: "Tamper-Proof",
      desc: "Certificates are cryptographically hashed and stored immutably."
    },
    {
      icon: <Database className="w-6 h-6 text-accent" />,
      title: "Decentralized",
      desc: "No single point of failure. Verified by a global network."
    },
    {
      icon: <Lock className="w-6 h-6 text-success" />,
      title: "Cryptographic Security",
      desc: "Advanced encryption mathematically guarantees authenticity."
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 relative overflow-hidden pb-20"
    >
      {/* Background Decorators */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 bg-background">
        <div className="absolute top-[-10%] sm:top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/10 blur-[100px]" />
      </div>

      <div className="max-w-4xl mx-auto w-full text-center mt-20 md:mt-32">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
           className="inline-flex items-center space-x-2 bg-surfaceHighlight border border-gray-800 rounded-full px-4 py-1.5 mb-8 shadow-sm"
        >
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
          </span>
           <span className="text-sm font-medium text-textSecondary">Live on Blockchain</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold tracking-tight text-textPrimary mb-6 leading-tight"
        >
          Verify the Future of <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
            Digital Credentials
          </span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-xl text-textSecondary mb-12 max-w-2xl mx-auto"
        >
          An immutable, decentralized system for issuing, managing, and instantly verifying academic and professional certificates.
        </motion.p>

        {/* Search Bar */}
        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          onSubmit={handleSearch}
          className="relative max-w-xl mx-auto w-full mb-20"
        >
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="input-field pl-12 pr-32 py-4 text-lg bg-surface shadow-sm focus:bg-surfaceHighlight"
            placeholder="Search Certificate ID (Requires Login)"
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
          />
          <button
            type="submit"
            className="absolute right-2 top-2 bottom-2 btn-primary !py-0 px-6 flex items-center space-x-2"
          >
            <span>Verify</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.form>

        {/* Feature Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left max-w-5xl mx-auto mt-20"
        >
          {features.map((feat, idx) => (
            <div key={idx} className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 rounded-xl bg-surfaceHighlight flex items-center justify-center mb-4 border border-gray-800">
                {feat.icon}
              </div>
              <h3 className="text-lg font-bold text-textPrimary mb-2">{feat.title}</h3>
              <p className="text-textSecondary text-sm leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Landing;
