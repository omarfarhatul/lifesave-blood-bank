import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Heart, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect path back to secure targets if any
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  const handleGoogleLogin = async (name: string, email: string, profile_image: string) => {
    setIsSubmitting(true);
    setShowGoogleModal(false);
    try {
      const user = await loginWithGoogle(name, email, profile_image);
      toast.success(`Logged in with Google as ${user.name}!`);
      navigate(from, { replace: true });
    } catch (err: any) {
      toast.error(err.message || 'Google Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const tempErrors: { email?: string; password?: string } = {};
    if (!email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Please provide a valid email';
    }
    if (!password) {
      tempErrors.password = 'Password is required';
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(from, { replace: true });
    } catch (err: any) {
      toast.error(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="login-container" className="min-h-[85vh] bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Link id="login-brand" to="/" className="flex items-center space-x-2">
            <Heart className="w-10 h-10 text-red-600 fill-red-600 animate-pulse" />
            <span className="font-sans font-bold text-2xl text-slate-900 tracking-tight">
              Life<span className="text-red-600">Save</span>
            </span>
          </Link>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">Sign in to your account</h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or{' '}
          <Link id="link-to-register" to="/register" className="font-medium text-red-600 hover:text-red-500 transition">
            create a new account for free
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg border border-slate-100 rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
                  }}
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                    errors.email ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                  }`}
                  placeholder="name@example.com"
                />
              </div>
              {errors.email && (
                <p id="error-email" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
                  }}
                  className={`block w-full pl-10 pr-10 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                    errors.password ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                  }`}
                  placeholder="••••••••"
                />
                <button
                  id="btn-toggle-password"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-hidden"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p id="error-password" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div>
              <button
                id="btn-login-submit"
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-xs text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 transition duration-150 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </div>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500 font-medium">Or continue with</span>
              </div>
            </div>

            {/* Google Button */}
            <div>
              <button
                id="btn-login-google"
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 shadow-xs cursor-pointer transition duration-150"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.258-3.133C18.337 2.155 15.56 1 12.24 1 5.92 1 12.24s4.92 11.24 11.24 11.24c6.6 0 11-4.632 11-11.24 0-.756-.08-1.334-.179-1.955H12.24z"
                  />
                </svg>
                Sign in with Google
              </button>
            </div>
          </form>

          {/* Quick Sandbox Login Helper for testing */}
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400 text-center uppercase tracking-wider font-mono">Sandbox Demo Accounts</p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              <button
                id="btn-quick-login-admin"
                onClick={() => {
                  setEmail('admin@bloodbank.com');
                  setPassword('Admin@123');
                }}
                className="w-full text-left px-3 py-2 bg-slate-50 border border-slate-100 hover:bg-slate-100 rounded-lg text-xs font-medium text-slate-600 transition"
              >
                Admin: <span className="font-semibold">admin@bloodbank.com</span> / Admin@123
              </button>
            </div>
          </div>
        </div>
      </div>

      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-scale-up">
            <div className="text-center space-y-1">
              <div className="flex justify-center">
                <svg className="w-10 h-10" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.258-3.133C18.337 2.155 15.56 1 12.24 1 5.92 1 12.24s4.92 11.24 11.24 11.24c6.6 0 11-4.632 11-11.24 0-.756-.08-1.334-.179-1.955H12.24z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-slate-900">Sign in with Google</h3>
              <p className="text-slate-500 text-xs">Choose an account to continue to LifeSave</p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleGoogleLogin('Omar Farhatul', 'omarfarhatul420@gmail.com', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-slate-300 transition text-left cursor-pointer"
              >
                <img
                  src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"
                  alt="Omar Farhatul"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 leading-tight">Omar Farhatul</p>
                  <p className="text-xs text-slate-400 font-mono truncate animate-pulse">omarfarhatul420@gmail.com</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleGoogleLogin('Alex Mercer', 'alex.mercer@gmail.com', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=100')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-slate-300 transition text-left cursor-pointer"
              >
                <img
                  src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=100"
                  alt="Alex Mercer"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 leading-tight">Alex Mercer</p>
                  <p className="text-xs text-slate-400 font-mono truncate">alex.mercer@gmail.com</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleGoogleLogin('Samantha Reed', 'samantha.reed@gmail.com', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-slate-300 transition text-left cursor-pointer"
              >
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100"
                  alt="Samantha Reed"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 leading-tight">Samantha Reed</p>
                  <p className="text-xs text-slate-400 font-mono truncate">samantha.reed@gmail.com</p>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowGoogleModal(false)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
