import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthService } from '../services/api';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2, ArrowRight, User, UserPlus } from 'lucide-react';

const Login = () => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isRegistering) {
                // Register
                await AuthService.register({ name, email, password, role: 'student' });
                toast.success('Registration successful! Logging you in...');
                
                // Immediately login after registration
                const data = await AuthService.login(email, password);
                toast.success(`Welcome, ${data.user.name}!`);
                navigate('/user');
            } else {
                // Login
                const data = await AuthService.login(email, password);
                if (data.user.role !== 'student') {
                    toast.error(`Account not authorized for User portal.`);
                    AuthService.logout();
                    setIsLoading(false);
                    return;
                }
                toast.success(`Welcome back, ${data.user.name}!`);
                navigate('/user');
            }
        } catch (err) {
            toast.error(err.error || err.message || `${isRegistering ? 'Registration' : 'Login'} failed.`);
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
            <div className="glass-panel p-8 rounded-2xl relative overflow-hidden shadow-lg border border-gray-800">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[60px] rounded-full" />
                
                <div className="relative z-10">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 mx-auto shadow-sm">
                        {isRegistering ? <UserPlus className="w-8 h-8 text-primary" /> : <User className="w-8 h-8 text-primary" />}
                    </div>
                    <h2 className="text-3xl font-bold text-textPrimary text-center mb-2">
                        {isRegistering ? 'Create Account' : 'User Portal'}
                    </h2>
                    <p className="text-textSecondary text-center mb-8">
                        {isRegistering ? 'Register to view your verifiable credentials.' : 'Access your verifiable digital credentials.'}
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <AnimatePresence>
                            {isRegistering && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-2"
                                >
                                    <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                                        <User className="w-4 h-4 text-textSecondary" /> Full Name
                                    </label>
                                    <input
                                        type="text"
                                        required={isRegistering}
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="input-field shadow-sm"
                                        placeholder="e.g. John Doe"
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-textPrimary flex items-center gap-2">
                                <Mail className="w-4 h-4 text-textSecondary" /> Email Address
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field shadow-sm"
                                placeholder={isRegistering ? "john@example.com" : "user@Axiom.com"}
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
                                className="input-field shadow-sm"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="btn-primary w-full py-4 mt-2 flex items-center justify-center space-x-2"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>{isRegistering ? 'Register & Sign In' : 'Sign In'}</span>}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-800 text-center space-y-4">
                        <p className="text-sm text-textSecondary">
                            {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
                            <button 
                                onClick={() => setIsRegistering(!isRegistering)} 
                                className="text-primary hover:underline font-semibold"
                                type="button"
                            >
                                {isRegistering ? 'Sign In' : 'Register Here'}
                            </button>
                        </p>
                        <p className="text-xs text-textSecondary pt-2">
                            Are you an Administrator? <Link to="/admin/login" className="text-primary hover:underline">Admin Login</Link>
                        </p>
                    </div>
                </div>
            </div>

            <Link to="/" className="flex items-center justify-center text-textSecondary hover:text-textPrimary mt-8 transition-colors text-sm">
                <ArrowRight className="w-4 h-4 rotate-180 mr-2" /> Back to Landing
            </Link>
        </motion.div>
    );
};

export default Login;
