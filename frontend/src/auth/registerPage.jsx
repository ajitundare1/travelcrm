import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Loader,
    Plane,
    ShieldCheck,
    CheckCircle2
} from 'lucide-react';
import API from '../api/axios';

export default function RegisterPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'ADMIN'
    });

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) {
            setError('All fields are required');
            return;
        }
        setLoading(true);
        try {
            await API.post('/auth/register', form);
            navigate('/');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Registration failed. Try again.');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full pl-12 pr-4 py-4 rounded-[1.25rem] bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium text-sm dark:text-white";

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-6 animate-in fade-in duration-700">
            <div className="w-full max-w-xl grid grid-cols-1 lg:grid-cols-2 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800">

                {/* LEFT - BRANDING (Hidden on mobile) */}
                <div className="hidden lg:flex flex-col justify-between p-8 bg-gradient-to-br from-indigo-600 to-purple-700 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full -ml-32 -mb-32 blur-3xl" />

                    <div className="relative z-10">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-8 shadow-xl">
                            <Plane size={28} className="-rotate-12" />
                        </div>
                        <h1 className="text-3xl font-black leading-tight">Join our <br />Travel Network</h1>
                        <p className="mt-4 text-indigo-100 font-medium">Empowering travel agencies with modern lead management.</p>
                    </div>

                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                                <CheckCircle2 size={14} />
                            </div>
                            <span className="text-xs font-bold text-indigo-50">Real-time collaboration</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                                <CheckCircle2 size={14} />
                            </div>
                            <span className="text-xs font-bold text-indigo-50">Advanced reporting</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT - FORM */}
                <div className="p-8 lg:p-10">
                    <div className="text-center lg:text-left mb-10">
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Create Account</h2>
                        <p className="text-sm font-medium text-gray-400 mt-2">Start your 14-day free trial today</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Full Name</label>
                            <div className="relative group">
                                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="John Doe"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="john@example.com"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Secure Password</label>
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

                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1">User Role</label>
                            <div className="relative group">
                                <ShieldCheck size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                    className={`${inputClass} appearance-none cursor-pointer`}
                                >
                                    <option value="ADMIN">System Administrator</option>
                                    <option value="SALES_EXECUTIVE">Sales Executive</option>
                                </select>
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
                                    Register Account
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-xs font-bold text-gray-400 mt-10">
                        ALREADY HAVE AN ACCOUNT?
                        <Link to="/" className="text-indigo-600 ml-2 hover:underline">SIGN IN HERE</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}