import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CertificateService, AuthService } from '../services/api';
import Loader from '../components/Loader';
import CertificateCard from '../components/CertificateCard';
import { GraduationCap, AlertCircle, Download, User } from 'lucide-react';
import toast from 'react-hot-toast';

const UserDashboard = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [certificates, setCertificates] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchCertificates = async (id) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await CertificateService.getStudentCertificates(id);
            setCertificates(response.certificates);
        } catch (err) {
            setError(err.error || err.message || "Could not fetch certificates.");
            setCertificates([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (!user || user.role !== 'student') {
            toast.error("Unauthorized access to User Portal.");
            navigate('/login');
        } else {
            setCurrentUser(user);
            fetchCertificates(user.name);
        }
    }, [navigate]);

    const handleDownload = (certId) => {
        toast.success(`Started download for ${certId}.pdf`);
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-6xl mx-auto px-4 py-8 mb-20"
        >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-bold text-textPrimary mb-2 flex items-center gap-3">
                        <GraduationCap className="text-primary w-10 h-10" />
                        My Certificates
                    </h1>
                    <p className="text-textSecondary max-w-xl">
                        View and manage your verifiable digital credentials. These records are anchored securely on the blockchain.
                    </p>
                </div>
                {currentUser && (
                    <div className="flex items-center gap-3 bg-surfaceHighlight/50 border border-gray-800 rounded-xl px-4 py-3 shadow-sm">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <User className="text-primary w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm text-textSecondary">Logged in as</p>
                            <p className="font-bold text-textPrimary text-sm">{currentUser.name}</p>
                        </div>
                    </div>
                )}
            </div>

            {isLoading ? (
                <Loader />
            ) : error ? (
                 <div className="bg-danger/10 border border-danger/30 rounded-xl p-8 flex flex-col items-center justify-center text-center">
                    <AlertCircle className="w-12 h-12 text-danger mb-4" />
                    <h3 className="text-lg font-bold text-textPrimary">Verification Error</h3>
                    <p className="text-textSecondary">{error}</p>
                 </div>
            ) : certificates.length === 0 ? (
                <div className="glass-panel rounded-2xl p-16 flex flex-col items-center justify-center text-center">
                    <GraduationCap className="w-16 h-16 text-gray-300 mb-4" />
                    <h3 className="text-xl font-bold text-textPrimary">No Certificates Found</h3>
                    <p className="text-textSecondary mt-2 max-w-sm">There are no verifiable credentials associated with this User.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {certificates.map((cert) => (
                        <div key={cert.id} className="relative group">
                            <CertificateCard certificate={cert} isValid={true} />
                            
                            <motion.button 
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleDownload(cert.id)}
                                className="absolute top-4 right-4 bg-surfaceHighlight hover:bg-primary border border-gray-800 hover:border-primary p-3 rounded-full shadow-md transition-colors z-10"
                                title="Download PDF"
                            >
                                <Download className="w-5 h-5 text-gray-500 group-hover:text-white" />
                            </motion.button>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

export default UserDashboard;
