import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { AuthAnimation } from '../components/AuthAnimation';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Truck, 
  Building,
  ShieldCheck 
} from 'lucide-react';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const from = location.state?.from?.pathname || '/dashboard';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'customer' // default
  });

  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showTransition, setShowTransition] = useState(false);

  // Read initial role from query parameters if available
  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'driver' || roleParam === 'customer') {
      setFormData((prev) => ({ ...prev, role: roleParam }));
    }
  }, [searchParams]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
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

  const selectRole = (role) => {
    setFormData((prev) => ({ ...prev, role }));
    setAuthError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setAuthError('');
    try {
      const result = await register(
        formData.name,
        formData.email,
        formData.phone,
        formData.password,
        formData.role
      );
      setShowTransition(true);
      setTimeout(() => {
        toast.success(`Account created! Welcome to LoadLink, ${result.user.name.split(' ')[0]}! 🚀`);
        navigate(from, { replace: true });
      }, 1500);
    } catch (err) {
      const message = err.message || 'Registration failed. Please try again.';
      setAuthError(message);
      toast.error(message);
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 w-full min-h-[calc(100vh-80px)] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-55 dark:bg-slate-955 relative select-none">
      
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
                Activating Account...
              </h2>
              <p className="text-slate-400 text-xs tracking-wider uppercase font-mono">Registering ledger node</p>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-lg space-y-8 glass-panel p-8 sm:p-10 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 shadow-2xl relative overflow-hidden">
        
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
            Create Account
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Join the dispatch network today. Setup takes less than 2 minutes.
          </p>
        </div>

        {/* Error Banner */}
        {authError && (
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-500/10 text-rose-500 text-xs border border-rose-500/20 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Account Type Selector Cards */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Account Type <span className="text-rose-500">*</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* Shipper card */}
              <button
                type="button"
                onClick={() => selectRole('customer')}
                className={`flex items-start gap-3.5 p-3.5 rounded-2xl border text-left transition-all duration-300 outline-none
                  ${
                    formData.role === 'customer'
                      ? 'border-blue-500/50 bg-blue-500/5 dark:bg-blue-500/10 ring-2 ring-blue-500/10'
                      : 'border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 bg-transparent'
                  }
                `}
              >
                <div className={`p-2 rounded-xl border transition-colors shrink-0
                  ${
                    formData.role === 'customer'
                      ? 'bg-blue-600 text-white border-transparent shadow-md'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }
                `}>
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xs text-slate-900 dark:text-white">
                    Shipper / Customer
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                    Post cargo dispatch orders and track active deliveries.
                  </p>
                </div>
              </button>

              {/* Carrier card */}
              <button
                type="button"
                onClick={() => selectRole('driver')}
                className={`flex items-start gap-3.5 p-3.5 rounded-2xl border text-left transition-all duration-300 outline-none
                  ${
                    formData.role === 'driver'
                      ? 'border-emerald-500/50 bg-emerald-500/5 dark:bg-emerald-500/10 ring-2 ring-emerald-500/10'
                      : 'border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 bg-transparent'
                  }
                `}
              >
                <div className={`p-2 rounded-xl border transition-colors shrink-0
                  ${
                    formData.role === 'driver'
                      ? 'bg-emerald-600 text-white border-transparent shadow-md'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }
                `}>
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xs text-slate-900 dark:text-white">
                    Carrier / Driver
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                    Accept cargo, optimize transit routes, and verify drop-offs.
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              type="text"
              placeholder="Marcus Vance"
              value={formData.name}
              onChange={handleInputChange}
              error={errors.name}
              icon={User}
              required
            />

            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              placeholder="555-0144"
              value={formData.phone}
              onChange={handleInputChange}
              error={errors.phone}
              icon={Phone}
              required
            />
          </div>

          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="name@example.com"
            value={formData.email}
            onChange={handleInputChange}
            error={errors.email}
            icon={Mail}
            required
          />

          <div className="relative">
            <Input
              label="Create Password"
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
              className="absolute right-4 top-[38px] text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-start gap-2.5 text-[11px] text-slate-500 dark:text-slate-455">
            <input
              type="checkbox"
              required
              id="terms"
              className="rounded border-slate-300 dark:border-slate-800 text-blue-500 focus:ring-blue-500 bg-transparent mt-0.5"
            />
            <label htmlFor="terms" className="leading-normal cursor-pointer select-none">
              I agree to the LoadLink{' '}
              <a href="#" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Privacy Policy
              </a>.
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full py-2.5 text-xs rounded-xl"
            isLoading={loading}
            icon={ShieldCheck}
          >
            Initialize Account
          </Button>
        </form>

        {/* Login link */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
