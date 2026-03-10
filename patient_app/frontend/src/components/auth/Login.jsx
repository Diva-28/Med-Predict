import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { User, Stethoscope, ArrowRight, Activity, Lock } from 'lucide-react';

const Login = () => {
    const { login, loading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Default to patient role and remove role selection
    const [activeRole, setActiveRole] = useState('patient');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleRoleSelect = (role) => {
        setActiveRole(role);
        setError('');
        // No longer pre-filling with mock credentials
        setEmail('');
        setPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = await login(email, password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] bg-primary/5 rounded-full blur-3xl"></div>
                <div className="absolute top-[20%] -left-[10%] w-[50%] h-[50%] bg-blue-400/5 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-8 z-10 animate-fade-in relative card-hover">
                <div className="text-center mb-10">
                    <div className="mx-auto h-16 w-16 bg-gradient-to-tr from-primary to-primary-hover rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 mb-6 transform rotate-3 hover:rotate-6 transition-transform">
                        <Activity className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">
                        Med Assist
                    </h2>
                    <p className="text-gray-500 font-medium">
                        AI-Powered Healthcare Platform
                    </p>
                </div>

                {false ? (
                    <div className="space-y-4">
                        <button
                            onClick={() => handleRoleSelect('patient')}
                            className="w-full flex items-center p-4 rounded-xl border-2 border-transparent bg-blue-50 hover:bg-white hover:border-primary hover:shadow-md transition-all duration-300 group btn-interaction"
                        >
                            <div className="h-12 w-12 rounded-full bg-white text-primary flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                <User className="w-6 h-6" />
                            </div>
                            <div className="ml-4 text-left">
                                <h3 className="text-lg font-bold text-gray-900">Login as Patient</h3>
                                <p className="text-xs text-gray-500">Access your health records</p>
                            </div>
                            <ArrowRight className="ml-auto w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
                        </button>

                        <button
                            onClick={() => handleRoleSelect('doctor')}
                            className="w-full flex items-center p-4 rounded-xl border-2 border-transparent bg-teal-50 hover:bg-white hover:border-teal-500 hover:shadow-md transition-all duration-300 group btn-interaction"
                        >
                            <div className="h-12 w-12 rounded-full bg-white text-teal-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                <Stethoscope className="w-6 h-6" />
                            </div>
                            <div className="ml-4 text-left">
                                <h3 className="text-lg font-bold text-gray-900">Login as Doctor</h3>
                                <p className="text-xs text-gray-500">Manage patients & appointments</p>
                            </div>
                            <ArrowRight className="ml-auto w-5 h-5 text-gray-300 group-hover:text-teal-600 transition-colors" />
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">


                        <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-6">
                                Welcome, Patient
                            </h3>
                        </div>

                        <div className="space-y-4">
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="input-field pl-12"
                                    placeholder="Email address"
                                />
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input-field pl-12"
                                    placeholder="Password"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-500 text-sm text-center bg-red-50 py-3 rounded-xl border border-red-100 flex items-center justify-center gap-2">
                                <Activity className="w-4 h-4" /> {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all shadow-lg shadow-primary/30 btn-interaction disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Signing In...' : 'Sign In'}
                        </button>

                        <div className="mt-6 pt-6 border-t border-gray-100">
                            <p className="text-xs text-center text-gray-400 font-medium mb-3 uppercase tracking-wider">Test Credentials</p>
                            <div className="grid grid-cols-1 gap-2">
                                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                    <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">Patient Access</p>
                                    <p className="text-xs text-gray-600 font-mono">patient@medassist.com</p>
                                    <p className="text-[10px] text-gray-400">Password: patient123</p>
                                </div>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Login;
