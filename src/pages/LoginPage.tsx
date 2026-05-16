import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, currentUser } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (currentUser) {
      navigate('/dashboard', { replace: true });
    }
  }, [currentUser, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    
    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#EEF2FF_0%,#F5F3FF_50%,#FDF2F8_100%)] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */ }
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-300 rounded-full blur-[120px] opacity-40 animate-pulse" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-pink-200 rounded-full blur-[120px] opacity-40 animate-pulse delay-1000" />
      <div className="absolute top-[20%] left-[20%] w-[30%] h-[30%] bg-blue-200 rounded-full blur-[100px] opacity-30 animate-pulse delay-500" />

      {/* Login Card */ }
      <div className={`w-full max-w-md bg-white/70 backdrop-blur-2xl border border-white/50 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-8 relative z-10 ${error ? 'error-shake' : 'page-enter'}`}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl mb-4 shadow-sm">
            <svg viewBox="0 0 100 100" className="w-10 h-10">
              <circle cx="50" cy="40" r="15" fill="#6366F1" />
              <path d="M50 60 Q30 60 25 85 L75 85 Q70 60 50 60 Z" fill="#6366F1" opacity="0.8" />
              <circle cx="75" cy="30" r="8" fill="#EC4899" />
              <path d="M75 30 L75 10" stroke="#EC4899" strokeWidth="2" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-indigo-900 font-display mb-1">Kids Area</h1>
          <p className="text-indigo-600 font-bold text-sm">نظام إدارة الفروع</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <Input
            label="البريد الإلكتروني"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@gmail.com"
            icon={<FaEnvelope />}
            required
            error={error ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة' : undefined}
          />

          <div className="relative">
            <Input
              label="كلمة المرور"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              icon={<FaLock />}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-4 top-[42px] text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <Button 
            type="submit" 
            fullWidth 
            size="lg" 
            className="mt-4"
            disabled={loading}
          >
            {loading ? 'جاري الدخول...' : 'تسجيل الدخول'}
          </Button>
        </form>

        <div className="mt-8 pt-8 border-t border-[var(--border-light)] text-center">
          <p className="text-xs text-[var(--text-muted)] font-medium">
            جميع الحقوق محفوظة © {new Date().getFullYear()} Kids Area
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
