import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthService } from '../services/api';
import toast from 'react-hot-toast';
import { ShieldCheck, Mail, Lock, Loader2, ArrowLeft, ArrowRight, Hexagon, Zap } from 'lucide-react';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const data = await AuthService.login(email, password);
            if (data.user.role !== 'admin') {
                toast.error(`Account not authorized for Admin portal.`);
                AuthService.logout();
                setIsLoading(false);
                return;
            }

            toast.success(`Welcome back, ${data.user.name}!`);
            navigate('/admin');
        } catch (err) {
            toast.error(err.error || err.message || "Login failed. Check credentials.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto px-4 py-20"
        >
            <div className="glass-panel p-8 rounded-2xl relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[60px] rounded-full" />
                
                <div className="relative z-10">
                    <div className="relative w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 mx-auto border border-primary/20 shadow-[0_0_15px_rgba(236,72,153,0.2)]">
                        <Hexagon className="w-12 h-12 text-primary drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
                        <Zap className="h-6 w-6 text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_5px_rgba(255,255,255,1)]" />
                    </div>
                    <h2 className="text-3xl font-bold text-textPrimary text-center mb-2">
                        Admin Portal
                    </h2>
                    <p className="text-textSecondary text-center mb-8">
                        Access the certificate issuance dashboard.
                    </p>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                                <Mail className="w-4 h-4 text-textSecondary" /> Email Address
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field"
                                placeholder="admin@Axiom.com"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                                <Lock className="w-4 h-4 text-textSecondary" /> Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field"
                                placeholder="••••••••"
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="btn-primary w-full py-4 flex items-center justify-center space-x-2"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Sign In as Admin</span>}
                        </button>
                    </form>
                </div>
            </div>

            <Link to="/login" className="flex items-center justify-center text-textSecondary hover:text-textPrimary mt-8 transition-colors text-sm">
                <ArrowRight className="w-4 h-4 rotate-180 mr-2" /> Back to User Login
            </Link>
        </motion.div>
    );
};

export default AdminLogin;
