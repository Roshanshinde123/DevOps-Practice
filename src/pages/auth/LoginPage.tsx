import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ROLE_DASHBOARD_PATH } from '@/services/mockAuthService';
import {
  FieldErrors,
  hasErrors,
  validateEmail,
  validateLoginPassword,
} from '@/utils/validation';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { Button } from '@/components/common/Button';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import {
  clearLoginTransitionPending,
  markLoginTransitionPending,
} from '@/components/common/MotionPrimitives';

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated, currentUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<'email' | 'password'>>({});
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated && currentUser && !signingIn) {
      navigate(ROLE_DASHBOARD_PATH[currentUser.role], { replace: true });
    }
  }, [isAuthenticated, currentUser, signingIn, navigate]);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setErrorMsg('');
    setFieldErrors((prev) => ({
      ...prev,
      email: value.trim() ? validateEmail(value, 'Institutional email') : undefined,
    }));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setErrorMsg('');
    setFieldErrors((prev) => ({
      ...prev,
      password: prev.password ? validateLoginPassword(value) : undefined,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (signingIn) return;
    setErrorMsg('');

    const nextErrors: FieldErrors<'email' | 'password'> = {
      email: validateEmail(email, 'Institutional email'),
      password: validateLoginPassword(password),
    };
    setFieldErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      setErrorMsg(nextErrors.email || nextErrors.password || 'Please fix the highlighted fields.');
      return;
    }

    const trimmedEmail = email.trim();
    setSigningIn(true);

    transitionTimerRef.current = window.setTimeout(() => {
      markLoginTransitionPending();
      const res = login(trimmedEmail, password, rememberMe);
      if (!res.success || !res.user) {
        clearLoginTransitionPending();
        setSigningIn(false);
        setErrorMsg(res.error || 'Authentication failed. Please check your credentials.');
        return;
      }

      showToast(`Welcome, ${res.user.name}`, 'success');
      navigate(ROLE_DASHBOARD_PATH[res.user.role], { replace: true });
    }, 240);
  };

  return (
    <AuthSplitLayout dimPhoto={signingIn}>
      <motion.div
        animate={
          signingIn
            ? { opacity: 0, y: -12, scale: 0.98 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="glass-elevated flex min-h-[560px] flex-col justify-center rounded-3xl p-7 sm:p-10"
      >
        <div className="mb-7">
          <img
            src="/img/branding/mitaoe-logo.png"
            alt="MIT Academy of Engineering"
            className="h-12 w-auto object-contain"
          />
        </div>

        <h1 className="text-[26px] font-extrabold leading-tight text-[#172B4D] sm:text-[28px]">
          Welcome to MITAOE Placement Portal
        </h1>
        <p className="mt-2 text-sm text-[#52677F]">
          Sign in to access your placement and career management workspace.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[13px] font-medium text-[#DC2626]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block text-[13px] font-semibold text-[#172B4D]"
            >
              Institutional Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52677F]" />
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="name@mitaoe.ac.in"
                className={`w-full rounded-xl border bg-white py-3 pl-9 pr-3 text-sm text-[#343A40] transition-all focus:outline-none ${inputBorderClass(
                  fieldErrors.email
                )}`}
              />
            </div>
            <FieldError message={fieldErrors.email} />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-[13px] font-semibold text-[#172B4D]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52677F]" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                placeholder="Enter your password"
                className={`w-full rounded-xl border bg-white py-3 pl-9 pr-10 text-sm text-[#343A40] transition-all focus:outline-none ${inputBorderClass(
                  fieldErrors.password
                )}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-[#52677F] hover:bg-[#F7F5F0] hover:text-[#172B4D]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldError message={fieldErrors.password} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#52677F]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#D8D2C7] text-[#172B4D] focus:ring-[#172B4D]"
              />
              <span>Remember Me</span>
            </label>

            <Link
              to="/forgot-password"
              className="font-semibold text-[#52677F] hover:text-[#172B4D] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={signingIn}
            className="w-full"
          >
            {signingIn ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-7 border-t border-[#D8D2C7]/80 pt-5 text-center text-[13px] text-[#52677F]">
          New student?{' '}
          <Link to="/signup" className="font-semibold text-[#172B4D] hover:underline">
            Create an account
          </Link>
        </div>
      </motion.div>
    </AuthSplitLayout>
  );
};
