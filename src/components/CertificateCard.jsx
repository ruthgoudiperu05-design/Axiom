import { motion } from 'framer-motion';
import { Copy, CheckCircle2, ShieldAlert, Link as LinkIcon, Award } from 'lucide-react';
import { copyToClipboard, shortenAddress, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const CertificateCard = ({ certificate, isValid = true }) => {
    if (!certificate) return null;

    const handleCopy = (text, type) => {
        copyToClipboard(text);
        toast.success(`${type} copied to clipboard!`);
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass-panel rounded-2xl overflow-hidden relative ${
                isValid ? 'border-success/30 shadow-[0_0_30px_rgba(16,185,129,0.1)]' : 'border-danger/30 shadow-[0_0_30px_rgba(239,68,68,0.1)]'
            }`}
        >
            {/* Top Banner */}
            <div className={`p-4 flex items-center justify-center space-x-2 ${
                isValid ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
            }`}>
                {isValid ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5 flex-shrink-0" />}
                <span className="font-semibold">{isValid ? 'Authentic On-Chain Record' : 'Invalid or Revoked Certificate'}</span>
            </div>

            <div className="p-8">
                {/* Certificate Header */}
                <div className="flex flex-col items-center text-center space-y-4 mb-8 pb-8 border-b border-gray-800">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                        <Award className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold text-textPrimary tracking-tight">{certificate.course || certificate.details?.course || "Course"}</h2>
                    <p className="text-textSecondary">Awarded to <span className="text-textPrimary font-semibold">{certificate.studentName || certificate.details?.studentName || "User"}</span></p>
                </div>

                {/* Blockchain Details */}
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-mono text-textSecondary uppercase">Certificate ID</label>
                            <p className="text-textPrimary font-mono bg-surfaceHighlight p-3 rounded-lg flex justify-between items-center break-all shadow-sm">
                                {certificate.id || certificate._id || "VERIFIED-RECORD"}
                            </p>
                        </div>
                        
                        <div className="space-y-2">
                            <label className="text-xs font-mono text-textSecondary uppercase">Issue Date</label>
                            <p className="text-textPrimary bg-surfaceHighlight p-3 rounded-lg shadow-sm">
                                {formatDate(certificate.timestamp || certificate.details?.timestamp || new Date().toISOString())}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-mono text-textSecondary uppercase flex items-center gap-2">
                            <LinkIcon className="w-4 h-4" /> Transaction Hash
                        </label>
                        <div className="flex items-center space-x-2">
                            <code className="flex-1 bg-surfaceHighlight p-3 rounded-lg text-primary text-sm break-all font-mono shadow-sm">
                                {certificate.txHash || certificate.details?.txHash || "0x...On-Chain"}
                            </code>
                            <button 
                                onClick={() => handleCopy(certificate.txHash || certificate.details?.txHash, "Transaction hash")}
                                className="p-3 bg-surfaceHighlight hover:bg-gray-800 rounded-lg transition-colors border border-gray-800 shadow-sm"
                                title="Copy Hash"
                            >
                                <Copy className="w-5 h-5 text-gray-500 hover:text-textPrimary" />
                            </button>
                        </div>
                    </div>

                    {(certificate.blockchainIssuer || certificate.details?.blockchainIssuer) && (
                        <div className="space-y-2 mt-4 pt-6 border-t border-gray-800">
                             <label className="text-xs font-mono text-textSecondary uppercase">Verified Issuer</label>
                             <p className="text-textPrimary font-medium flex items-center gap-2">
                                 <ShieldAlert className="w-4 h-4 text-primary" />
                                 {certificate.blockchainIssuer || certificate.details?.blockchainIssuer}
                             </p>
                        </div>
                    )}
                </div>
            </div>
            
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />
        </motion.div>
    );
};

export default CertificateCard;
