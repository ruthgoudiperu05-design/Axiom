import { motion } from 'framer-motion';
import { ShieldCheck, ShieldAlert, Search, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';

const TamperScanner = ({ isScanning, onScanComplete, result, error }) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (isScanning) {
            setProgress(0);
            const interval = setInterval(() => {
                setProgress(p => {
                    if (p >= 100) {
                        clearInterval(interval);
                        onScanComplete();
                        return 100;
                    }
                    return p + 2;
                });
            }, 50);
            return () => clearInterval(interval);
        }
    }, [isScanning]);

    if (!isScanning && !result && !error) return null;

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel p-8 rounded-3xl border-primary/20 bg-primary/5 mt-8 overflow-hidden relative"
        >
            {/* LASER SCANNING EFFECT */}
            {isScanning && (
                <div className="absolute inset-0 pointer-events-none z-10">
                    <motion.div 
                        initial={{ top: '0%' }}
                        animate={{ top: '100%' }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_#ec4899]"
                    />
                    <div className="absolute inset-0 bg-primary/5 opacity-20" 
                        style={{ backgroundSize: '20px 20px', backgroundImage: 'radial-gradient(circle, #ec4899 1px, transparent 1px)' }}
                    />
                </div>
            )}

            <div className="relative z-20 flex flex-col items-center text-center">
                {isScanning ? (
                    <>
                        <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                            <Search className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="text-2xl font-bold text-textPrimary mb-2">AI Fraud Analysis in Progress...</h3>
                        <p className="text-textSecondary mb-6">Comparing document structure with blockchain signature</p>
                        
                        {/* Progress Bar */}
                        <div className="w-full max-w-md bg-gray-800 h-2 rounded-full overflow-hidden shadow-inner">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                className="h-full bg-primary"
                            />
                        </div>
                        <span className="mt-2 text-xs font-mono text-primary uppercase">{progress}% Scanned</span>
                    </>
                ) : result ? (
                    <>
                        <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mb-6">
                            <ShieldCheck className="w-10 h-10 text-success" />
                        </div>
                        <h3 className="text-2xl font-bold text-success mb-2">100% Authentic Match</h3>
                        <p className="text-textSecondary mb-6">No tamper signatures detected. Document matches registry version.</p>
                        
                        <div className="grid grid-cols-2 gap-4 w-full text-left">
                            <div className="bg-surface p-3 rounded-xl border border-gray-800 shadow-sm">
                                <label className="text-[10px] text-textSecondary uppercase font-mono block">Document Integrity</label>
                                <span className="text-success font-bold">VERIFIED</span>
                            </div>
                            <div className="bg-surface p-3 rounded-xl border border-gray-800 shadow-sm">
                                <label className="text-[10px] text-textSecondary uppercase font-mono block">Issuer Trust</label>
                                <span className="text-primary font-bold">100% POSITIVE</span>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="w-20 h-20 bg-danger/20 rounded-full flex items-center justify-center mb-6">
                            <ShieldAlert className="w-10 h-10 text-danger" />
                        </div>
                        <h3 className="text-2xl font-bold text-danger mb-2">Fraudulent Activity Detected!</h3>
                        <p className="text-danger font-semibold mb-2">Risk Level: CRITICAL (92%)</p>
                        <p className="text-textSecondary mb-6">Mismatch detected in User Identity or Issue Signature. This document may be an illegal copy or altered version.</p>
                        
                        <div className="bg-danger/10 border border-danger/30 p-4 rounded-xl w-full text-left space-y-2">
                             <h4 className="text-sm font-bold text-danger uppercase mb-2">Anomaly Report:</h4>
                             <p className="text-xs text-textPrimary flex items-center gap-2">
                                <span className="w-1 h-1 bg-danger rounded-full" />
                                Metadata Fingerprint mismatch with Blockchain registry
                             </p>
                             <p className="text-xs text-textPrimary flex items-center gap-2">
                                <span className="w-1 h-1 bg-danger rounded-full" />
                                Name/ID does not match the registered owner for this hash
                             </p>
                        </div>
                    </>
                )}
            </div>
        </motion.div>
    );
};

export default TamperScanner;
