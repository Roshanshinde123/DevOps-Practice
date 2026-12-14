import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { validateEmail } from '@/utils/validation';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { Button } from '@/components/common/Button';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email, 'Institutional email');
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
  };

  return (
    <AuthSplitLayout>
      <div className="glass-elevated flex min-h-[560px] flex-col justify-between rounded-3xl p-7 sm:p-10">
        <div>
          <div className="mb-7 flex items-center justify-between gap-3">
            <img
              src="/img/branding/mitaoe-logo.png"
              alt="MIT Academy of Engineering"
              className="h-12 w-auto object-contain"
            />
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#52677F] hover:text-[#172B4D] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </Link>
          </div>

          <h1 className="text-[26px] font-extrabold leading-tight text-[#172B4D] sm:text-[28px]">
            Reset Portal Password
          </h1>
          <p className="mt-2 text-sm text-[#52677F]">
            Enter your registered institutional email to initiate password recovery.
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

          {submitted ? (
            <div className="mt-6 space-y-5">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#BBE5D3] bg-[#E8F5EF] p-4 text-[13px] text-[#16865B]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Frontend Prototype Mode</p>
                  <p className="mt-1">
                    Password reset emails require a connected backend email service (planned for
                    Spring Boot Auth Integration). Contact your MITAOE portal administrator or
                    refer to <code>README.md</code> for frontend testing credentials.
                  </p>
                </div>
              </div>
              <Link to="/login" className="block">
                <Button variant="primary" size="lg" className="w-full">
                  Return to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-[13px] font-semibold text-[#172B4D]"
                >
                  Institutional Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52677F]" />
                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEmail(val);
                      setErrorMsg(
                        val.trim() ? validateEmail(val, 'Institutional email') || '' : ''
                      );
                    }}
                    placeholder="name@mitaoe.ac.in"
                    className={`w-full rounded-xl border bg-white py-3 pl-9 pr-3 text-sm text-[#343A40] transition-all focus:outline-none ${inputBorderClass(
                      errorMsg
                    )}`}
                  />
                </div>
                <FieldError message={errorMsg} />
              </div>
              <Button type="submit" variant="primary" size="lg" className="w-full">
                Request Password Reset
              </Button>
            </form>
          )}
        </div>

        <div className="mt-7 border-t border-[#D8D2C7]/80 pt-5 text-center text-[13px] text-[#52677F]">
          Remembered your credentials?{' '}
          <Link to="/login" className="font-semibold text-[#172B4D] hover:underline">
            Sign in to portal
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
};
