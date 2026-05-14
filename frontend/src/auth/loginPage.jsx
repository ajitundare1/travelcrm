import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Plane,
    Eye,
    EyeOff,
    Lock,
    Mail,
    ArrowRight,
    Loader,
    Globe,
    CheckCircle2
} from 'lucide-react';
import API from '../api/axios';

export default function LoginPage() {
    const [form, setForm] = useState({
        email: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) {
            setError('Please enter your credentials');
            return;
        }
        setLoading(true);
        try {
            const response = await API.post('/auth/login', form);
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full pl-12 pr-4 py-4 rounded-[1.25rem] bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium text-sm dark:text-white";

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-6 animate-in fade-in duration-700">
            <div className="w-full max-w-xl grid grid-cols-1 lg:grid-cols-2 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800">

                {/* LEFT - BRANDING */}
                <div className="hidden lg:flex flex-col justify-between p-8 bg-gradient-to-br from-indigo-600 to-purple-700 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full -ml-32 -mb-32 blur-3xl" />

                    <div className="relative z-10">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-8 shadow-xl">
                            <Plane size={28} className="-rotate-12" />
                        </div>
                        <h1 className="text-3xl font-black leading-tight">Welcome <br />Back to CRM</h1>
                        <p className="mt-4 text-indigo-100 font-medium">Your global travel business command center.</p>
                    </div>

                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                                <CheckCircle2 size={14} />
                            </div>
                            <span className="text-xs font-bold text-indigo-50">Secure Authentication</span>
                        </div>

                    </div>
                </div>

                {/* RIGHT - FORM */}
                <div className="p-8 lg:p-10">
                    <div className="text-center lg:text-left mb-10">
                        <div className="lg:hidden flex justify-center mb-6">
                            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                <Plane size={24} className="-rotate-12" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Login</h2>
                        <p className="text-sm font-medium text-gray-400 mt-2">Access your travel leads dashboard</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1">Email Id</label>
                            <div className="relative group">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="admin@travelcrm.com"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-[10px] font-black text-gray-400  tracking-widest">Password</label>
                                <a href="#" className="text-[10px] font-black text-indigo-600 hover:underline  tracking-widest">Forgot?</a>
                            </div>
                            <div className="relative group">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className={inputClass}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(p => !p)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 px-4 py-3 rounded-2xl text-xs font-bold animate-in slide-in-from-top-2">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 rounded-xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-100 disabled:opacity-50"
                        >
                            {loading ? <Loader size={20} className="animate-spin" /> : (
                                <>
                                    Login to System
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-xs font-bold text-gray-400 mt-10">
                        NEW TO THE SYSTEM?
                        <Link to="/register" className="text-indigo-600 ml-2 hover:underline">CREATE ACCOUNT</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}