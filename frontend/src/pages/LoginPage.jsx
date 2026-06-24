import React, { useState } from 'react';
import { useNavigate, Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { AuthAnimation } from '../components/AuthAnimation';
import { Mail, Lock, AlertCircle, Eye, EyeOff, Truck, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  // Destination to redirect after login
  const from = location.state?.from?.pathname || '/dashboard';
  const isExpired = searchParams.get('expired') === 'true';

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('driver'); // 'driver' | 'customer'
  const [showTransition, setShowTransition] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setAuthError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setAuthError('');
    try {
      const result = await login(formData.email, formData.password);
      // Trigger premium success transition screen
      setShowTransition(true);
      setTimeout(() => {
        toast.success(`Welcome back, ${result.user.name.split(' ')[0]}! 👋`);
        navigate(from, { replace: true });
      }, 1500);
    } catch (err) {
      const message = err.message || 'Verification failed. Please try again.';
      setAuthError(message);
      toast.error(message);
      setLoading(false);
    }
  };

  // Helper to click-fill test credentials and set role tab
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    if (role === 'driver') {
      setFormData({ email: 'driver@loadlink.com', password: 'password123' });
    } else {
      setFormData({ email: 'customer@loadlink.com', password: 'password123' });
    }
    setErrors({});
    setAuthError('');
  };

  return (
    <div className="flex-1 w-full min-h-[calc(100vh-80px)] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 relative select-none">
      
      {/* Premium Transition Overlay */}
      {showTransition && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center text-white transition-opacity duration-500 animate-fadeIn">
          <div className="space-y-6 text-center">
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              {/* Spinning Route Ring */}
              <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-blue-500 border-r-emerald-500 animate-spin" />
              <Truck className="w-8 h-8 text-white animate-pulse" />
            </div>
            <div className="space-y-2">
              <h2 className="font-heading font-black text-2xl tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                Connecting Route...
              </h2>
              <p className="text-slate-400 text-xs tracking-wider uppercase font-mono">Securing cargo channel</p>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-md space-y-8 glass-panel p-8 sm:p-10 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 shadow-2xl relative overflow-hidden">
        
        {/* Header Branding */}
        <div className="flex justify-center mb-4">
          <img
            src="/Loadlink_logo.png"
            alt="LoadLink Logo"
            className="h-9 w-auto object-contain"
          />
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="font-heading font-black text-2xl text-slate-900 dark:text-white tracking-tight">
            Sign In
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Welcome back. Enter your credentials below to enter console.
          </p>
        </div>

        {/* Premium Role Selection Switcher */}
        <div className="p-1 rounded-2xl bg-slate-105 dark:bg-slate-900/60 border border-slate-200/40 dark:border-slate-800/50 grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => handleRoleSelect('driver')}
            className={`flex items-center justify-center gap-2 py-2.5 text-[11px] font-semibold rounded-xl transition-all duration-300 select-none outline-none
              ${
                selectedRole === 'driver'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/30 dark:border-slate-700/30 font-bold scale-[1.01]'
                  : 'text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }
            `}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Carrier / Driver</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleSelect('customer')}
            className={`flex items-center justify-center gap-2 py-2.5 text-[11px] font-semibold rounded-xl transition-all duration-300 select-none outline-none
              ${
                selectedRole === 'customer'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/30 dark:border-slate-700/30 font-bold scale-[1.01]'
                  : 'text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }
            `}
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Shipper / Customer</span>
          </button>
        </div>

        {/* Session Expired Banner */}
        {isExpired && (
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 text-amber-550 text-xs border border-amber-500/20 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 animate-bounce" />
            <span>Session expired. Please re-authenticate your dashboard path.</span>
          </div>
        )}

        {/* Error Banner */}
        {authError && (
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-500/10 text-rose-500 text-xs border border-rose-500/20 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="e.g. driver@loadlink.com"
            value={formData.email}
            onChange={handleInputChange}
            error={errors.email}
            icon={Mail}
            required
          />

          <div className="relative">
            <Input
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleInputChange}
              error={errors.password}
              icon={Lock}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-[38px] text-slate-450 hover:text-slate-650 dark:hover:text-slate-200 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <label className="flex items-center gap-2 text-slate-500 dark:text-slate-450 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-slate-300 dark:border-slate-800 text-blue-500 focus:ring-blue-500 bg-transparent"
              />
              <span>Remember Session</span>
            </label>
            <a href="#" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
              Forgot password?
            </a>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full py-2.5 text-xs rounded-xl"
            isLoading={loading}
          >
            Sign In to Console
          </Button>
        </form>

        {/* Navigation Links */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Join Fleet
          </Link>
        </p>
      </div>
    </div>
  );
};
