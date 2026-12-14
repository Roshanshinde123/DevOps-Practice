import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  MailCheck,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { EngineeringBranch } from '@/types';
import {
  FieldErrors,
  hasErrors,
  validateConfirmPassword,
  validateCorporateEmail,
  validateFreeText,
  validateLocation,
  validateMitaoeLoginEmail,
  validateNewPassword,
  validateOrganizationText,
  validateOtpCode,
  validatePersonName,
  validatePhone,
  validatePrn,
  validateStudentInstitutionalEmail,
  validateTitleText,
  validateUrl,
} from '@/utils/validation';
import { Button } from '@/components/common/Button';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import {
  markLoginTransitionPending,
  PageTransition,
  WarmAmbientBackdrop,
} from '@/components/common/MotionPrimitives';
import { Tabs } from '@/components/common/Tabs';
import { AsciiField } from '@/components/ui/ascii-field';

const PROGRAMME_OPTIONS = [
  { label: 'B.Tech (Standard 4 Years)', course: 'B.Tech', durationYears: 4 },
  { label: 'B.Tech Lateral Entry (3 Years)', course: 'B.Tech Lateral', durationYears: 3 },
  { label: 'M.Tech (2 Years)', course: 'M.Tech', durationYears: 2 },
  { label: 'MCA (2 Years)', course: 'MCA', durationYears: 2 },
] as const;

const ENGINEERING_BRANCHES: EngineeringBranch[] = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Chemical Engineering',
  'Civil Engineering',
];

export const SignupPage: React.FC = () => {
  const { registerStudent, registerFaculty } = useAuth();
  const { submitCompanyRegistrationRequest, refreshData } = useDemoData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'student' | 'faculty' | 'company'>('student');

  // Student Registration Form State
  const [name, setName] = useState('');
  const [prn, setPrn] = useState('');
  const [email, setEmail] = useState('');
  const [admissionYear, setAdmissionYear] = useState(2023);
  const [courseName, setCourseName] = useState<string>('B.Tech');
  const [programDurationYears, setProgramDurationYears] = useState<number>(4);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [studentError, setStudentError] = useState('');
  const [studentFieldErrors, setStudentFieldErrors] = useState<
    FieldErrors<'name' | 'prn' | 'email' | 'password' | 'confirmPassword' | 'terms'>
  >({});

  // Company Registration Request State + Email OTP Auth
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [headquarters, setHeadquarters] = useState('');
  const [companySize, setCompanySize] = useState('201–500 employees');
  const [hrLeadName, setHrLeadName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpTargetEmail, setOtpTargetEmail] = useState('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number>(0);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpVerifiedAt, setOtpVerifiedAt] = useState('');
  const [otpError, setOtpError] = useState('');
  const [companyError, setCompanyError] = useState('');
  const [companyFieldErrors, setCompanyFieldErrors] = useState<
    FieldErrors<
      | 'companyName'
      | 'industry'
      | 'hrLeadName'
      | 'contactEmail'
      | 'contactPhone'
      | 'website'
      | 'headquarters'
      | 'description'
    >
  >({});
  const [companySubmittedName, setCompanySubmittedName] = useState('');

  // Faculty Registration Form State
  const [facName, setFacName] = useState('');
  const [facEmail, setFacEmail] = useState('');
  const [facBranch, setFacBranch] = useState<EngineeringBranch>('Computer Engineering');
  const [facDesignation, setFacDesignation] = useState('Faculty Placement Coordinator');
  const [facPhone, setFacPhone] = useState('');
  const [facPassword, setFacPassword] = useState('');
  const [facConfirmPassword, setFacConfirmPassword] = useState('');
  const [facShowPass, setFacShowPass] = useState(false);
  const [facShowConfirmPass, setFacShowConfirmPass] = useState(false);
  const [facTermsAccepted, setFacTermsAccepted] = useState(false);
  const [facultyError, setFacultyError] = useState('');
  const [facultyFieldErrors, setFacultyFieldErrors] = useState<
    FieldErrors<
      'name' | 'email' | 'designation' | 'phone' | 'password' | 'confirmPassword' | 'terms'
    >
  >({});

  const batchEndYear = admissionYear + programDurationYears;
  const computedBatchLabel = `${admissionYear}–${batchEndYear}`;

  const handleAdmissionOrCourseChange = (nextAdmissionYear: number, nextCourse: string) => {
    const prog = PROGRAMME_OPTIONS.find((p) => p.course === nextCourse) ?? PROGRAMME_OPTIONS[0];
    setAdmissionYear(nextAdmissionYear);
    setCourseName(prog.course);
    setProgramDurationYears(prog.durationYears);
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError('');

    const nextErrors: FieldErrors<
      'name' | 'prn' | 'email' | 'password' | 'confirmPassword' | 'terms'
    > = {
      name: validatePersonName(name, 'Full name'),
      prn: validatePrn(prn),
      email: validateStudentInstitutionalEmail(email, 'Institutional email'),
      password: validateNewPassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: termsAccepted ? undefined : 'Please acknowledge the MITAOE Placement Cell portal terms.',
    };
    setStudentFieldErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      setStudentError('Please correct the highlighted fields before creating your account.');
      return;
    }

    const expectedCompletionDate = `${batchEndYear}-05-31`;
    const res = registerStudent({
      name: name.trim(),
      prn: prn.trim(),
      email: email.trim(),
      branch: 'Computer Engineering',
      department: 'School of Computer Engineering & Technology',
      graduationYear: batchEndYear,
      admissionYear,
      courseName: `${courseName} (${programDurationYears} Years)`,
      batchLabel: computedBatchLabel,
      programDurationYears,
      expectedCompletionDate,
      password,
    });

    if (!res.success) {
      setStudentError(res.error || 'Registration failed.');
      return;
    }

    refreshData();
    markLoginTransitionPending();
    showToast('Student account created', 'success', 'Welcome to MITAOE Placement Portal.');
    navigate('/student/dashboard', { replace: true });
  };

  const handleFacultySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFacultyError('');

    const nextErrors: FieldErrors<
      'name' | 'email' | 'designation' | 'phone' | 'password' | 'confirmPassword' | 'terms'
    > = {
      name: validatePersonName(facName, 'Full name'),
      email: validateMitaoeLoginEmail(facEmail, 'MITAOE email'),
      designation: validateTitleText(facDesignation, 'Designation', {
        minLength: 2,
        maxLength: 80,
      }),
      phone: validatePhone(facPhone, true),
      password: validateNewPassword(facPassword),
      confirmPassword: validateConfirmPassword(facPassword, facConfirmPassword),
      terms: facTermsAccepted
        ? undefined
        : 'Please confirm your MITAOE faculty department coordination role.',
    };
    setFacultyFieldErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      setFacultyError('Please correct the highlighted fields before creating your faculty account.');
      return;
    }

    const res = registerFaculty({
      name: facName.trim(),
      email: facEmail.trim(),
      branch: facBranch,
      designation: facDesignation.trim(),
      phone: facPhone.trim(),
      password: facPassword,
    });

    if (!res.success) {
      setFacultyError(res.error || 'Faculty registration failed.');
      return;
    }

    refreshData();
    markLoginTransitionPending();
    showToast('Faculty account created', 'success', `Assigned branch: ${facBranch}`);
    navigate('/faculty/dashboard', { replace: true });
  };

  const handleSendCompanyOtp = () => {
    setCompanyError('');
    setOtpError('');
    const emailErr = validateCorporateEmail(contactEmail, 'Corporate email');
    if (emailErr) {
      setCompanyFieldErrors((prev) => ({ ...prev, contactEmail: emailErr }));
      setCompanyError(emailErr);
      return;
    }
    const normalized = contactEmail.trim().toLowerCase();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpTargetEmail(normalized);
    setOtpExpiresAt(Date.now() + 5 * 60 * 1000);
    setOtpInput('');
    setOtpVerified(false);
    setOtpVerifiedAt('');
    showToast('Email OTP generated', 'info', `Enter verification code ${code} for ${normalized}.`);
  };

  const handleVerifyCompanyOtp = () => {
    setOtpError('');
    const normalized = contactEmail.trim().toLowerCase();
    if (!generatedOtp || otpTargetEmail !== normalized) {
      setOtpError('Please request a fresh OTP for the current corporate email address.');
      return;
    }
    if (Date.now() > otpExpiresAt) {
      setOtpError('This OTP has expired. Please click Resend OTP.');
      return;
    }
    const codeErr = validateOtpCode(otpInput);
    if (codeErr) {
      setOtpError(codeErr);
      return;
    }
    if (otpInput.trim() !== generatedOtp) {
      setOtpError('Incorrect OTP code. Please check and re-enter the 6-digit verification code.');
      return;
    }
    const nowIso = new Date().toISOString();
    setOtpVerified(true);
    setOtpVerifiedAt(nowIso);
    showToast('Corporate email verified', 'success', 'Email OTP authentication completed.');
  };

  const handleCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCompanyError('');
    setCompanySubmittedName('');

    const nextErrors: FieldErrors<
      | 'companyName'
      | 'industry'
      | 'hrLeadName'
      | 'contactEmail'
      | 'contactPhone'
      | 'website'
      | 'headquarters'
      | 'description'
    > = {
      companyName: validateOrganizationText(companyName, 'Company name'),
      industry: validateOrganizationText(industry, 'Industry sector'),
      hrLeadName: validatePersonName(hrLeadName, 'HR contact name'),
      contactEmail: validateCorporateEmail(contactEmail, 'Corporate email'),
      contactPhone: validatePhone(contactPhone, false),
      website: validateUrl(website, 'Corporate website', false),
      headquarters: validateLocation(headquarters, 'Headquarters location', false),
      description: validateFreeText(description, 'Company overview', {
        required: false,
        minLength: 5,
        maxLength: 1000,
      }),
    };
    setCompanyFieldErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      setCompanyError('Please correct the highlighted fields before submitting your request.');
      return;
    }

    const normalizedEmail = contactEmail.trim().toLowerCase();
    if (!otpVerified || otpTargetEmail !== normalizedEmail) {
      const msg = 'Please verify your corporate email via Email OTP before submitting the request.';
      setOtpError(msg);
      setCompanyError(msg);
      return;
    }

    try {
      const created = submitCompanyRegistrationRequest({
        companyName,
        industry,
        website,
        headquarters,
        companySize,
        hrLeadName,
        contactEmail,
        contactPhone,
        description,
        emailDomainVerified: true,
        otpVerifiedAt,
      });
      setCompanySubmittedName(created.name);
      showToast(
        'Company request submitted',
        'success',
        'Your request is marked Pending for TPO and Admin review.'
      );
      setCompanyName('');
      setIndustry('');
      setWebsite('');
      setHeadquarters('');
      setHrLeadName('');
      setContactEmail('');
      setContactPhone('');
      setDescription('');
      setGeneratedOtp('');
      setOtpTargetEmail('');
      setOtpInput('');
      setOtpVerified(false);
      setOtpVerifiedAt('');
      setOtpError('');
    } catch (err) {
      setCompanyError(err instanceof Error ? err.message : 'Could not submit company request.');
    }
  };

  return (
    <div className="warm-page-bg relative min-h-screen overflow-hidden px-4 py-8 sm:px-6">
      <WarmAmbientBackdrop />
      <img
        src="/img/backgrounds/Sunlit Neoclassical Admin Block Campus.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-[#CBD2DC]/75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-br from-[#172B4D]/20 via-[#334155]/24 to-[#172B4D]/28"
      />
      <AsciiField
        colors={['#52677F', '#334155', '#172B4D']}
        cell={10}
        wander
        sweep
        className="z-[2] opacity-35"
      />
      <PageTransition className="relative z-10 mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D2C7] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#172B4D] transition-colors hover:bg-[#F7F5F0]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Sign In
          </Link>
          <img
            src="/img/branding/mitaoe-logo.png"
            alt="MIT Academy of Engineering"
            className="h-9 w-auto object-contain"
          />
        </div>

        <div className="glass-elevated rounded-3xl p-6 sm:p-8 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A68B65]/80">
          <h1 className="text-[24px] font-extrabold text-[#172B4D] sm:text-[26px]">
            MITAOE Placement Portal Registration
          </h1>
          <p className="mt-1 text-sm text-[#52677F]">
            Students and faculty coordinators can register with their institutional email. Corporate
            recruiters may submit a company onboarding request for TPO verification.
          </p>

          <div className="mt-5">
            <Tabs
              activeTab={tab}
              onChange={(t) => setTab(t as 'student' | 'faculty' | 'company')}
              tabs={[
                { id: 'student', label: 'Student Registration' },
                { id: 'faculty', label: 'Faculty Registration' },
                { id: 'company', label: 'Company Registration Request' },
              ]}
            />
          </div>

          {tab === 'student' ? (
            <form onSubmit={handleStudentSubmit} className="mt-6 space-y-4" noValidate>
              <div className="flex items-center gap-2 rounded-xl border border-[#D8D2C7] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#343A40]">
                <GraduationCap className="h-4 w-4 shrink-0 text-[#A68B65]" />
                <span>
                  Student self-registration activates portal onboarding. TPO and Super Admin accounts
                  are provisioned centrally.
                </span>
              </div>

              {studentError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#F6C2C2] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#D64545]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{studentError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setName(val);
                      setStudentError('');
                      setStudentFieldErrors((prev) => ({
                        ...prev,
                        name: val ? validatePersonName(val, 'Full name') : undefined,
                      }));
                    }}
                    placeholder="e.g., Tanmay Kulkarni"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      studentFieldErrors.name
                    )}`}
                  />
                  <FieldError message={studentFieldErrors.name} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    PRN Number
                  </label>
                  <input
                    type="text"
                    required
                    value={prn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPrn(val);
                      setStudentError('');
                      setStudentFieldErrors((prev) => ({
                        ...prev,
                        prn: val ? validatePrn(val) : undefined,
                      }));
                    }}
                    placeholder="e.g., 202301040110"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm font-mono focus:outline-none ${inputBorderClass(
                      studentFieldErrors.prn
                    )}`}
                  />
                  <FieldError message={studentFieldErrors.prn} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                      onChange={(e) => {
                      const val = e.target.value;
                      setEmail(val);
                      setStudentError('');
                      setStudentFieldErrors((prev) => ({
                        ...prev,
                        email: val.trim()
                          ? validateStudentInstitutionalEmail(val, 'Institutional email')
                          : undefined,
                      }));
                    }}
                    placeholder="student.name@mitaoe.ac.in"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      studentFieldErrors.email
                    )}`}
                  />
                  <FieldError message={studentFieldErrors.email} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Course / Programme
                  </label>
                  <select
                    value={courseName}
                    onChange={(e) => handleAdmissionOrCourseChange(admissionYear, e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-sm text-[#343A40] focus:border-[#172B4D] focus:outline-none"
                  >
                    {PROGRAMME_OPTIONS.map((opt) => (
                      <option key={opt.course} value={opt.course}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Admission Year
                  </label>
                  <select
                    value={admissionYear}
                    onChange={(e) =>
                      handleAdmissionOrCourseChange(Number(e.target.value), courseName)
                    }
                    className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-sm text-[#343A40] focus:border-[#172B4D] focus:outline-none"
                  >
                    {[2022, 2023, 2024, 2025, 2026, 2027].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr} (Batch {yr}–{yr + programDurationYears})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPassword(val);
                        setStudentError('');
                        setStudentFieldErrors((prev) => ({
                          ...prev,
                          password: val ? validateNewPassword(val) : undefined,
                          confirmPassword: confirmPassword
                            ? validateConfirmPassword(val, confirmPassword)
                            : prev.confirmPassword,
                        }));
                      }}
                      placeholder="Minimum 8 characters"
                      className={`w-full rounded-lg border px-3 py-2 pr-9 text-sm focus:outline-none ${inputBorderClass(
                        studentFieldErrors.password
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <FieldError message={studentFieldErrors.password} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Confirm Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConfirmPassword(val);
                        setStudentError('');
                        setStudentFieldErrors((prev) => ({
                          ...prev,
                          confirmPassword: val
                            ? validateConfirmPassword(password, val)
                            : undefined,
                        }));
                      }}
                      placeholder="Re-enter password"
                      className={`w-full rounded-lg border px-3 py-2 pr-9 text-sm focus:outline-none ${inputBorderClass(
                        studentFieldErrors.confirmPassword
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((p) => !p)}
                      aria-label={showConfirmPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    >
                      {showConfirmPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <FieldError message={studentFieldErrors.confirmPassword} />
                </div>
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#667085]">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setTermsAccepted(checked);
                      setStudentFieldErrors((prev) => ({
                        ...prev,
                        terms: checked ? undefined : prev.terms,
                      }));
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-[#E2E7EE] text-[#075A96]"
                  />
                  <span>
                    I confirm that my academic details and PRN will be verified by MITAOE Faculty and
                    the Training &amp; Placement Office before drive participation.
                  </span>
                </label>
                <FieldError message={studentFieldErrors.terms} />
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Create Student Account
              </Button>
            </form>
          ) : tab === 'faculty' ? (
            <form onSubmit={handleFacultySubmit} className="mt-6 space-y-4" noValidate>
              <div className="flex items-center gap-2 rounded-xl border border-[#D8D2C7] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#343A40]">
                <UserCheck className="h-4 w-4 shrink-0 text-[#A68B65]" />
                <span>
                  Faculty Placement Coordinators must register using an official{' '}
                  <code>@mitaoe.ac.in</code> institutional email address.
                </span>
              </div>

              {facultyError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#F6C2C2] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#D64545]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{facultyError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={facName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFacName(val);
                      setFacultyError('');
                      setFacultyFieldErrors((prev) => ({
                        ...prev,
                        name: val ? validatePersonName(val, 'Full name') : undefined,
                      }));
                    }}
                    placeholder="e.g., Prof Rajesh Kulkarni"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      facultyFieldErrors.name
                    )}`}
                  />
                  <FieldError message={facultyFieldErrors.name} />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Official MITAOE Email (@mitaoe.ac.in)
                  </label>
                  <input
                    type="email"
                    required
                    value={facEmail}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFacEmail(val);
                      setFacultyError('');
                      setFacultyFieldErrors((prev) => ({
                        ...prev,
                        email: val.trim()
                          ? validateMitaoeLoginEmail(val, 'MITAOE email')
                          : undefined,
                      }));
                    }}
                    placeholder="faculty.name@mitaoe.ac.in"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      facultyFieldErrors.email
                    )}`}
                  />
                  <FieldError message={facultyFieldErrors.email} />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Assigned Department / Branch
                  </label>
                  <select
                    value={facBranch}
                    onChange={(e) => setFacBranch(e.target.value as EngineeringBranch)}
                    className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-sm text-[#343A40] focus:border-[#172B4D] focus:outline-none"
                  >
                    {ENGINEERING_BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Designation
                  </label>
                  <input
                    type="text"
                    required
                    value={facDesignation}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFacDesignation(val);
                      setFacultyError('');
                      setFacultyFieldErrors((prev) => ({
                        ...prev,
                        designation: val
                          ? validateTitleText(val, 'Designation', { minLength: 2, maxLength: 80 })
                          : undefined,
                      }));
                    }}
                    placeholder="e.g., Faculty Placement Coordinator"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      facultyFieldErrors.designation
                    )}`}
                  />
                  <FieldError message={facultyFieldErrors.designation} />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={facPhone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFacPhone(val);
                      setFacultyError('');
                      setFacultyFieldErrors((prev) => ({
                        ...prev,
                        phone: val.trim() ? validatePhone(val, true) : undefined,
                      }));
                    }}
                    placeholder="+91 98230 12345"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      facultyFieldErrors.phone
                    )}`}
                  />
                  <FieldError message={facultyFieldErrors.phone} />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={facShowPass ? 'text' : 'password'}
                      required
                      value={facPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFacPassword(val);
                        setFacultyError('');
                        setFacultyFieldErrors((prev) => ({
                          ...prev,
                          password: val ? validateNewPassword(val) : undefined,
                          confirmPassword: facConfirmPassword
                            ? validateConfirmPassword(val, facConfirmPassword)
                            : prev.confirmPassword,
                        }));
                      }}
                      placeholder="Minimum 8 characters"
                      className={`w-full rounded-lg border px-3 py-2 pr-9 text-sm focus:outline-none ${inputBorderClass(
                        facultyFieldErrors.password
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => setFacShowPass((p) => !p)}
                      aria-label={facShowPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    >
                      {facShowPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <FieldError message={facultyFieldErrors.password} />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Confirm Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={facShowConfirmPass ? 'text' : 'password'}
                      required
                      value={facConfirmPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFacConfirmPassword(val);
                        setFacultyError('');
                        setFacultyFieldErrors((prev) => ({
                          ...prev,
                          confirmPassword: val
                            ? validateConfirmPassword(facPassword, val)
                            : undefined,
                        }));
                      }}
                      placeholder="Re-enter password"
                      className={`w-full rounded-lg border px-3 py-2 pr-9 text-sm focus:outline-none ${inputBorderClass(
                        facultyFieldErrors.confirmPassword
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => setFacShowConfirmPass((p) => !p)}
                      aria-label={facShowConfirmPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    >
                      {facShowConfirmPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <FieldError message={facultyFieldErrors.confirmPassword} />
                </div>
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#667085]">
                  <input
                    type="checkbox"
                    checked={facTermsAccepted}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFacTermsAccepted(checked);
                      setFacultyFieldErrors((prev) => ({
                        ...prev,
                        terms: checked ? undefined : prev.terms,
                      }));
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-[#D8D2C7] text-[#172B4D]"
                  />
                  <span>
                    I confirm my MITAOE faculty appointment and responsibility for academic
                    verification and student readiness coordination.
                  </span>
                </label>
                <FieldError message={facultyFieldErrors.terms} />
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Create Faculty Account
              </Button>
            </form>
          ) : (
            <form onSubmit={handleCompanySubmit} className="mt-6 space-y-4" noValidate>
              <div className="flex items-start gap-2.5 rounded-xl border border-[#D8D2C7] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#343A40]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A68B65]" />
                <span>
                  Company requests require an official <strong>corporate domain email</strong>{' '}
                  (personal domains like <code>@gmail.com</code> and student{' '}
                  <code>@mitaoe.ac.in</code> emails are blocked) plus{' '}
                  <strong>Email OTP Authentication</strong>. Approved status remains{' '}
                  <strong>Pending</strong> until reviewed by TPO / Super Admin.
                </span>
              </div>

              {companySubmittedName && (
                <div className="flex items-start gap-2 rounded-lg border border-[#BBE5D3] bg-[#E8F5EF] px-3.5 py-3 text-[13px] text-[#16865B]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Registration request for <strong>{companySubmittedName}</strong> submitted with{' '}
                    <strong>Pending</strong> status.
                  </span>
                </div>
              )}

              {companyError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#F6C2C2] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#D64545]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{companyError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCompanyName(val);
                      setCompanyError('');
                      setCompanyFieldErrors((prev) => ({
                        ...prev,
                        companyName: val
                          ? validateOrganizationText(val, 'Company name')
                          : undefined,
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      companyFieldErrors.companyName
                    )}`}
                  />
                  <FieldError message={companyFieldErrors.companyName} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Industry Sector
                  </label>
                  <input
                    type="text"
                    required
                    value={industry}
                    onChange={(e) => {
                      const val = e.target.value;
                      setIndustry(val);
                      setCompanyError('');
                      setCompanyFieldErrors((prev) => ({
                        ...prev,
                        industry: val
                          ? validateOrganizationText(val, 'Industry sector')
                          : undefined,
                      }));
                    }}
                    placeholder="e.g., Enterprise SaaS, Automotive"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      companyFieldErrors.industry
                    )}`}
                  />
                  <FieldError message={companyFieldErrors.industry} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    HR Contact Name
                  </label>
                  <input
                    type="text"
                    required
                    value={hrLeadName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHrLeadName(val);
                      setCompanyError('');
                      setCompanyFieldErrors((prev) => ({
                        ...prev,
                        hrLeadName: val ? validatePersonName(val, 'HR contact name') : undefined,
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      companyFieldErrors.hrLeadName
                    )}`}
                  />
                  <FieldError message={companyFieldErrors.hrLeadName} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Official Corporate Email (Domain &amp; OTP Verified)
                  </label>
                  <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContactEmail(val);
                        setCompanyError('');
                        setOtpError('');
                        setOtpVerified(false);
                        setOtpVerifiedAt('');
                        setGeneratedOtp('');
                        setOtpTargetEmail('');
                        setOtpInput('');
                        setCompanyFieldErrors((prev) => ({
                          ...prev,
                          contactEmail: val.trim()
                            ? validateCorporateEmail(val, 'Corporate email')
                            : undefined,
                        }));
                      }}
                      placeholder="hr@yourcompany.com"
                      className={`w-full flex-1 rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                        companyFieldErrors.contactEmail
                      )}`}
                    />
                    {otpVerified && otpTargetEmail === contactEmail.trim().toLowerCase() ? (
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#BBDAD0] bg-[#EEF6F3] px-3 py-2 text-xs font-bold text-[#2F6F5E]">
                        <MailCheck className="h-4 w-4" /> OTP Verified
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleSendCompanyOtp}
                        className="shrink-0"
                      >
                        <KeyRound className="h-3.5 w-3.5" />{' '}
                        {generatedOtp ? 'Resend OTP' : 'Send Email OTP'}
                      </Button>
                    )}
                  </div>
                  <FieldError message={companyFieldErrors.contactEmail} />

                  {generatedOtp && !otpVerified && (
                    <div className="mt-3 space-y-2.5 rounded-xl border border-[#D8D2C7] bg-[#F7F5F0]/85 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#172B4D]">
                          Email OTP Authentication ({otpTargetEmail})
                        </span>
                        <span className="rounded-md border border-[#A68B65]/40 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#7A613E]">
                          Demo OTP: {generatedOtp}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) => {
                            setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                            setOtpError('');
                          }}
                          placeholder="Enter 6-digit OTP"
                          className={`w-full flex-1 rounded-lg border bg-white px-3 py-2 text-sm font-mono tracking-widest focus:outline-none ${inputBorderClass(
                            otpError
                          )}`}
                        />
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={handleVerifyCompanyOtp}
                          className="shrink-0"
                        >
                          Verify OTP
                        </Button>
                      </div>
                      <FieldError message={otpError} />
                    </div>
                  )}
                  {!generatedOtp && otpError && <FieldError message={otpError} />}
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContactPhone(val);
                      setCompanyFieldErrors((prev) => ({
                        ...prev,
                        contactPhone: val.trim() ? validatePhone(val, false) : undefined,
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      companyFieldErrors.contactPhone
                    )}`}
                  />
                  <FieldError message={companyFieldErrors.contactPhone} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Corporate Website
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWebsite(val);
                      setCompanyFieldErrors((prev) => ({
                        ...prev,
                        website: val.trim()
                          ? validateUrl(val, 'Corporate website', false)
                          : undefined,
                      }));
                    }}
                    placeholder="https://company.com"
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      companyFieldErrors.website
                    )}`}
                  />
                  <FieldError message={companyFieldErrors.website} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Headquarters Location
                  </label>
                  <input
                    type="text"
                    value={headquarters}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeadquarters(val);
                      setCompanyFieldErrors((prev) => ({
                        ...prev,
                        headquarters: val.trim()
                          ? validateLocation(val, 'Headquarters location', false)
                          : undefined,
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      companyFieldErrors.headquarters
                    )}`}
                  />
                  <FieldError message={companyFieldErrors.headquarters} />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Company Size
                  </label>
                  <select
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                  >
                    <option value="1–50 employees">1–50 employees</option>
                    <option value="51–200 employees">51–200 employees</option>
                    <option value="201–500 employees">201–500 employees</option>
                    <option value="501–1,000 employees">501–1,000 employees</option>
                    <option value="1,000+ employees">1,000+ employees</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Company Overview &amp; Hiring Scope
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDescription(val);
                      setCompanyFieldErrors((prev) => ({
                        ...prev,
                        description: val.trim()
                          ? validateFreeText(val, 'Company overview', {
                              required: false,
                              minLength: 5,
                              maxLength: 1000,
                            })
                          : undefined,
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                      companyFieldErrors.description
                    )}`}
                  />
                  <FieldError message={companyFieldErrors.description} />
                </div>
              </div>

              <Button type="submit" variant="navy" size="lg" className="w-full">
                Submit Company Registration Request
              </Button>
            </form>
          )}
        </div>
      </PageTransition>
    </div>
  );
};
