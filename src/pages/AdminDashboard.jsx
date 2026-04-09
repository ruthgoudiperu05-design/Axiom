import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CertificateService, AuthService } from '../services/api';
import toast from 'react-hot-toast';
import { Upload, FilePlus, Key, User, BookOpen, Calendar, Loader2, CheckCircle2, Copy, ShieldCheck } from 'lucide-react';

const AdminDashboard = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (!user || user.role !== 'admin') {
      toast.error("Unauthorized access to Admin Portal.");
      navigate('/admin/login');
    }
  }, [navigate]);

  const [successData, setSuccessData] = useState(null);
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    studentName: '',
    studentId: '',
    course: '',
    issueDate: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
      const selectedInfo = e.target.files[0];
      if (selectedInfo) {
          setFile(selectedInfo);
          toast.success(`Attached file: ${selectedInfo.name}`);
      }
  }

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!formData.studentName || !formData.course) {
      toast.error("Please fill in required fields.");
      return;
    }

    setIsSubmitting(true);
    setSuccessData(null);
    const loadingToast = toast.loading("Generating cryptographic hash and publishing to blockchain...");

    try {
      const data = new FormData();
      data.append('studentName', formData.studentName);
      data.append('studentId', formData.studentId);
      data.append('course', formData.course);
      if (file) {
          data.append('file', file);
      } else {
          toast.error("Please upload a certificate file.");
          toast.dismiss(loadingToast);
          setIsSubmitting(false);
          return;
      }

      const response = await CertificateService.issueCertificate(data);
      
      toast.dismiss(loadingToast);
      toast.success("Certificate successfully issued on-chain!", { duration: 5000 });
      
      setSuccessData({
        id: response.certificateId,
        txHash: response.txHash,
        studentName: formData.studentName
      });

      setFormData({ studentName: '', studentId: '', course: '', issueDate: '' });
      setFile(null);
      
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error(err.error || err.message || 'Failed to issue certificate');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto px-4 py-8 mb-20"
    >
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-textPrimary mb-2 flex items-center gap-3">
            <Key className="text-primary w-8 h-8" />
            Admin Portal
        </h1>
        <p className="text-textSecondary">Issue secure, mathematically verifiable credentials.</p>
      </div>

      {successData && (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 glass-panel border-success/30 p-6 rounded-2xl bg-success/5 flex flex-col md:flex-row items-center justify-between gap-6"
        >
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-success" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-textPrimary">Certificate Issued Successfully!</h3>
                    <p className="text-sm text-textSecondary">Awarded to {successData.studentName}</p>
                </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                <div className="bg-surfaceHighlight p-3 rounded-lg border border-gray-800 flex-1">
                    <label className="text-[10px] uppercase text-gray-400 font-mono block mb-1">Generated ID</label>
                    <div className="flex items-center justify-between gap-3">
                        <code className="text-primary font-mono text-sm">{successData.id}</code>
                        <button 
                            onClick={() => {
                                navigator.clipboard.writeText(successData.id);
                                toast.success("ID copied!");
                            }}
                            className="text-gray-400 hover:text-textPrimary transition-colors"
                        >
                            <Copy className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                        onClick={() => navigate(`/verify?id=${successData.id}`)}
                        className="btn-primary flex items-center justify-center gap-2"
                    >
                        <ShieldCheck className="w-4 h-4" />
                        Verify Now
                    </button>
                    <button 
                        onClick={() => setSuccessData(null)}
                        className="btn-secondary"
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
              <div className="glass-panel p-6 rounded-2xl">
                  <h3 className="font-bold text-textPrimary mb-4 flex items-center gap-2">
                      <FilePlus className="w-5 h-5 text-primary" />
                      Issue New
                  </h3>
                  <p className="text-sm text-textSecondary leading-relaxed">
                      Fill out the user's details. When you click Issue, the data is hashed using SHA-256 and anchored to the blockchain, ensuring it can never be altered.
                  </p>
              </div>

              <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-primary">
                  <h3 className="font-semibold text-textPrimary mb-2">Network Status</h3>
                  <div className="flex items-center space-x-2 text-sm text-textSecondary mb-2">
                      <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
                      <span>Ethereum Mainnet Connected</span>
                  </div>
                  <div className="text-xs font-mono text-gray-400">Block: 18459210</div>
              </div>
          </div>

          <div className="md:col-span-2">
            <form onSubmit={handleIssue} className="glass-panel p-6 sm:p-8 rounded-2xl relative overflow-hidden">
                <h2 className="text-2xl font-bold text-textPrimary mb-6">Certificate Details</h2>
                
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                                <User className="w-4 h-4 text-textSecondary" /> User Name *
                            </label>
                            <input
                                type="text"
                                name="studentName"
                                required
                                value={formData.studentName}
                                onChange={handleInputChange}
                                className="input-field"
                                placeholder="e.g. Satoshi Nakamoto"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                                <User className="w-4 h-4 text-textSecondary" /> User ID
                            </label>
                            <input
                                type="text"
                                name="studentId"
                                value={formData.studentId}
                                onChange={handleInputChange}
                                className="input-field"
                                placeholder="e.g. USER-9921"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-textSecondary" /> Course/Degree *
                        </label>
                        <input
                            type="text"
                            name="course"
                            required
                            value={formData.course}
                            onChange={handleInputChange}
                            className="input-field"
                            placeholder="e.g. Master of Computer Science"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-textSecondary" /> Issue Date
                        </label>
                        <input
                            type="date"
                            name="issueDate"
                            value={formData.issueDate}
                            onChange={handleInputChange}
                            className="input-field bg-white"
                        />
                    </div>

                    <div className="space-y-2 pb-6 border-b border-gray-800">
                        <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                            <Upload className="w-4 h-4 text-textSecondary" /> Attach Document (Optional PDF/Image)
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center hover:bg-surfaceHighlight hover:border-gray-400 transition-all cursor-pointer">
                            <input 
                                type="file" 
                                id="cert-file" 
                                className="hidden" 
                                onChange={handleFileChange}
                                accept=".pdf,.png,.jpg,.jpeg"
                            />
                            <label htmlFor="cert-file" className="cursor-pointer flex flex-col items-center">
                                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                <span className="text-sm font-medium text-primary">Browse files</span>
                                <span className="text-xs text-textSecondary mt-1">{file ? file.name : "Limit 5MB. PDF, PNG, or JPG."}</span>
                            </label>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all shadow-md
                            ${isSubmitting ? 'bg-primary/50 cursor-not-allowed' : 'bg-primary hover:bg-primaryHover'}`}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span className="text-white">Publishing to Blockchain...</span>
                            </>
                        ) : (
                            <span className="text-white">Issue Certificate On-Chain</span>
                        )}
                    </button>
                </div>
            </form>
          </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
