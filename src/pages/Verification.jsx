import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useVerify } from '../hooks/useVerify';
import CertificateCard from '../components/CertificateCard';
import Loader from '../components/Loader';
import QrScanner from '../components/QrScanner';
import TamperScanner from '../components/TamperScanner';
import { Search, Upload, QrCode, AlertTriangle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { CertificateService, AuthService } from '../services/api';

const Verification = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { verify, isLoading, result, error, setResult, setError } = useVerify();
    
    const [searchInput, setSearchInput] = useState('');
    const [showScanner, setShowScanner] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [scannedFile, setScannedFile] = useState(null);
    const [fileScanResult, setFileScanResult] = useState(null);
    const [fileScanError, setFileScanError] = useState(null);

    // Protect route
    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (!user) {
            toast.error("Please login to access the Verification Portal.");
            navigate('/login');
        }
    }, [navigate]);

    // Initial load from URL params
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const id = params.get('id');
        if (id) {
            setSearchInput(id);
            verify(id);
        }
    }, [location]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            navigate(`?id=${encodeURIComponent(searchInput.trim())}`);
            verify(searchInput.trim());
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            setScannedFile(file);
            setResult(null);
            setError(null);
            setFileScanResult(null);
            setFileScanError(null);
            setIsScanning(true);
            
            try {
                const formData = new FormData();
                formData.append('file', file);
                const response = await CertificateService.verifyFile(formData);
                setFileScanResult(response);
            } catch (err) {
                setFileScanError(err.error || err.message || "Verification failed");
            }
        }
    };

    const onScanComplete = () => {
        setIsScanning(false);
        if (fileScanError) {
             setError(fileScanError);
        } else if (fileScanResult) {
             toast.success("Document verified matching on-chain data.");
             setResult(fileScanResult);
        } else {
             setError("An unexpected error occurred during verification.");
        }
    };

    const handleScanSuccess = (decodedText) => {
        setShowScanner(false);
        setSearchInput(decodedText);
        verify(decodedText);
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto px-4 py-8 mb-20"
        >
            {result || error ? (
                <button 
                    onClick={() => {
                        setResult(null);
                        navigate('/verify');
                        setSearchInput('');
                    }}
                    className="flex items-center text-textSecondary hover:text-textPrimary mb-8 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Verification Search
                </button>
            ) : null}

            <div className="mb-10 text-center">
                <h1 className="text-4xl font-bold text-textPrimary mb-4">Verification Portal</h1>
                <p className="text-textSecondary max-w-2xl mx-auto">
                    Verify the cryptographic authenticity of any certificate issued on our network using its ID, File, or QR Code.
                </p>
            </div>

            {!result && !error && !isLoading && (
                <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="glass-panel p-8 rounded-2xl max-w-2xl mx-auto"
                >
                    <form onSubmit={handleSearch} className="mb-8">
                        <label className="block text-sm font-medium text-textPrimary mb-2">
                            Certificate ID or Hash
                        </label>
                        <div className="flex space-x-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    placeholder="e.g. CERT-98214 or 0x3f8..."
                                    className="input-field pl-10"
                                />
                            </div>
                            <button type="submit" className="btn-primary">
                                Verify
                            </button>
                        </div>
                    </form>

                    <div className="relative flex py-5 items-center">
                        <div className="flex-grow border-t border-gray-800"></div>
                        <span className="flex-shrink-0 mx-4 text-textSecondary text-sm font-medium">Or verify via</span>
                        <div className="flex-grow border-t border-gray-800"></div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div className="relative border border-gray-800 hover:border-primary/50 bg-surfaceHighlight/50 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-surfaceHighlight group">
                            <input 
                                type="file" 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                                onChange={handleFileUpload}
                                accept=".pdf,.png,.jpg"
                                title="Upload Certificate File"
                            />
                            <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center mb-3 shadow-sm group-hover:bg-primary/10 transition-colors">
                                <Upload className="w-6 h-6 text-primary" />
                            </div>
                            <span className="font-medium text-textPrimary mb-1">Upload File</span>
                            <span className="text-xs text-textSecondary text-center">Verify digital signature</span>
                        </div>

                        <button 
                            onClick={() => setShowScanner(true)}
                            className="border border-gray-800 hover:border-primary/50 bg-surfaceHighlight/50 rounded-xl p-6 flex flex-col items-center justify-center transition-all hover:bg-surfaceHighlight group"
                        >
                            <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center mb-3 shadow-sm group-hover:bg-primary/10 transition-colors">
                                <QrCode className="w-6 h-6 text-primary" />
                            </div>
                            <span className="font-medium text-textPrimary mb-1">Scan QR Code</span>
                            <span className="text-xs text-textSecondary text-center">Use device camera</span>
                        </button>
                    </div>
                </motion.div>
            )}

            <TamperScanner 
                isScanning={isScanning} 
                onScanComplete={onScanComplete} 
                result={result} 
                error={error} 
            />

            <AnimatePresence mode="wait">
                {isLoading && (
                    <motion.div
                        key="loader"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-20"
                    >
                        <Loader />
                    </motion.div>
                )}

                {error && !isLoading && (
                    <motion.div
                        key="error"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-panel border-danger/30 p-8 rounded-2xl flex flex-col items-center text-center max-w-lg mx-auto"
                    >
                        <div className="w-20 h-20 bg-danger/10 rounded-full flex items-center justify-center mb-6">
                            <AlertTriangle className="w-10 h-10 text-danger" />
                        </div>
                        <h2 className="text-2xl font-bold text-textPrimary mb-2">Verification Failed</h2>
                        <p className="text-textSecondary mb-6">{error}</p>
                        <button onClick={() => { setError(null); setSearchInput(''); }} className="btn-secondary w-full">
                            Try Another Search
                        </button>
                    </motion.div>
                )}

                {result && !isLoading && (
                   <motion.div key="result">
                       <CertificateCard certificate={result} isValid={result.isValid} />
                   </motion.div>
                )}
            </AnimatePresence>

            {showScanner && (
                <QrScanner 
                    onScanSuccess={handleScanSuccess} 
                    onClose={() => setShowScanner(false)} 
                />
            )}
        </motion.div>
    );
};

export default Verification;
