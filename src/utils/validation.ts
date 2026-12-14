export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

export function hasErrors<T extends string>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some((msg) => Boolean(msg));
}

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const HTML_ANGLE_REGEX = /[<>]/;

/**
 * Person names: strictly letters and spaces (no numbers or special characters).
 */
export function validatePersonName(value: string, label = 'Full name'): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (!/^[A-Za-z\s]+$/.test(value)) {
    return `${label} can only contain letters and spaces (no numbers or special characters).`;
  }
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  if (trimmed.length > 100) return `${label} must be 100 characters or fewer.`;
  return undefined;
}

const PERSONAL_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.in',
  'yahoo.co.in',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'proton.me',
  'protonmail.com',
  'rediffmail.com',
  'aol.com',
  'gmx.com',
  'mail.com',
  'zoho.com',
  'yandex.com',
]);

const BLOCKED_CAMPUS_DOMAINS = ['mitaoe.ac.in', 'mitaoe.test'];

const STRICT_EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;

/**
 * Standard institutional / corporate email validation.
 */
export function validateEmail(value: string, label = 'Email address'): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return `Please enter a valid ${label.toLowerCase()} (e.g., name@mitaoe.ac.in).`;
  }
  if (trimmed.length > 160) return `${label} must be 160 characters or fewer.`;
  return undefined;
}

/**
 * Strict MITAOE login email policy: strictly permits @mitaoe.ac.in addresses only.
 */
export function validateMitaoeLoginEmail(
  value: string,
  label = 'Institutional email'
): string | undefined {
  const baseErr = validateEmail(value, label);
  if (baseErr) return baseErr;
  const domain = value.trim().toLowerCase().split('@')[1] || '';
  if (domain !== 'mitaoe.ac.in') {
    return `Only @mitaoe.ac.in email addresses are valid for login.`;
  }
  return undefined;
}

/**
 * Faculty Employee / Staff ID: 4-20 alphanumeric characters or hyphens.
 */
export function validateFacultyId(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Faculty / Employee ID is required.';
  if (!/^[A-Za-z0-9-]{4,20}$/.test(trimmed)) {
    return 'Faculty ID must be 4–20 letters, numbers, or hyphens.';
  }
  return undefined;
}

/**
 * Student self-registration email policy: permits @mitaoe.ac.in or @mitaoe.test institutional emails.
 */
export function validateStudentInstitutionalEmail(
  value: string,
  label = 'Institutional email'
): string | undefined {
  const baseErr = validateEmail(value, label);
  if (baseErr) return baseErr;
  const domain = value.trim().toLowerCase().split('@')[1] || '';
  const isCampusDomain = BLOCKED_CAMPUS_DOMAINS.some(
    (d) => domain === d || domain.endsWith(`.${d}`)
  );
  if (!isCampusDomain) {
    return `${label} must use an official @mitaoe.ac.in or @mitaoe.test email address.`;
  }
  return undefined;
}

/**
 * Corporate email domain validation for company registration:
 * verifies email syntax via regex, rejects personal domains (@gmail.com, @yahoo.com, etc.),
 * and blocks @mitaoe.ac.in / @mitaoe.test student/campus domains.
 */
export function validateCorporateEmail(
  value: string,
  label = 'Corporate email'
): string | undefined {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > 160) return `${label} must be 160 characters or fewer.`;
  if (!STRICT_EMAIL_REGEX.test(trimmed)) {
    return `Please enter a valid ${label.toLowerCase()} using an official company domain (e.g., hr@company.com).`;
  }
  const domain = trimmed.split('@')[1] || '';
  if (PERSONAL_EMAIL_DOMAINS.has(domain)) {
    return `Personal email domains (@${domain}) are not permitted for company registration. Please use an official corporate email.`;
  }
  if (BLOCKED_CAMPUS_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) {
    return `Campus domains (@${domain}) are blocked for company registration. Only authorized company domains are allowed.`;
  }
  return undefined;
}

/**
 * 6-digit Email OTP validation.
 */
export function validateOtpCode(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Verification OTP is required.';
  if (!/^\d{6}$/.test(trimmed)) {
    return 'OTP must be a 6-digit numeric code.';
  }
  return undefined;
}

/**
 * Login password check: required only (preserves existing seeded test passwords).
 */
export function validateLoginPassword(value: string): string | undefined {
  if (!value) return 'Please enter your password.';
  return undefined;
}

/**
 * New account password check: minimum 8 characters, no spaces.
 */
export function validateNewPassword(value: string, label = 'Password'): string | undefined {
  if (!value) return `${label} is required.`;
  if (/\s/.test(value)) return `${label} cannot contain spaces.`;
  if (value.length < 8) return `${label} must be at least 8 characters long.`;
  if (value.length > 128) return `${label} must be 128 characters or fewer.`;
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): string | undefined {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Password and Confirm Password do not match.';
  return undefined;
}

/**
 * Student PRN: 8-16 alphanumeric characters.
 */
export function validatePrn(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'PRN number is required.';
  if (!/^[A-Za-z0-9]{8,16}$/.test(trimmed)) {
    return 'PRN must be 8–16 alphanumeric characters (letters and numbers only).';
  }
  return undefined;
}

/**
 * Phone number: digits, spaces, +, -, parentheses; 10-15 digits total.
 */
export function validatePhone(value: string, required = false): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? 'Phone number is required.' : undefined;
  if (!/^\+?[\d\s()-]{7,20}$/.test(trimmed)) {
    return 'Phone number can only contain digits, spaces, +, -, and parentheses.';
  }
  const digits = trimmed.replace(/\D/g, '').length;
  if (digits < 10 || digits > 15) {
    return 'Phone number must contain 10 to 15 digits.';
  }
  return undefined;
}

/**
 * HTTP/HTTPS URL validation.
 */
export function validateUrl(
  value: string,
  label = 'URL',
  required = false
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? `${label} is required.` : undefined;
  if (/\s/.test(trimmed) || !/^https?:\/\//i.test(trimmed)) {
    return `Please enter a valid ${label} starting with http:// or https://.`;
  }
  try {
    const parsed = new URL(trimmed);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return `Please enter a valid ${label} with a domain name.`;
    }
  } catch {
    return `Please enter a valid ${label} starting with http:// or https://.`;
  }
  return undefined;
}

/**
 * Company, school, department, organization, or industry names.
 */
export function validateOrganizationText(
  value: string,
  label: string,
  required = true
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? `${label} is required.` : undefined;
  if (!/^[A-Za-z0-9\s&.,'()\-/–]+$/.test(trimmed)) {
    return `${label} can only contain letters, numbers, spaces, and standard punctuation (& . , ' - /).`;
  }
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  if (trimmed.length > 140) return `${label} must be 140 characters or fewer.`;
  return undefined;
}

/**
 * City, campus venue, or headquarters location.
 */
export function validateLocation(
  value: string,
  label = 'Location',
  required = true
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? `${label} is required.` : undefined;
  if (!/^[A-Za-z0-9\s,.\-/()]+$/.test(trimmed)) {
    return `${label} can only contain letters, numbers, spaces, commas, periods, hyphens, and slashes.`;
  }
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  if (trimmed.length > 150) return `${label} must be 150 characters or fewer.`;
  return undefined;
}

/**
 * Address field (allows commas, periods, slashes, hyphens, # for house/flat numbers).
 */
export function validateAddress(value: string, required = false): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? 'Address is required.' : undefined;
  if (CONTROL_CHAR_REGEX.test(trimmed) || HTML_ANGLE_REGEX.test(trimmed)) {
    return 'Address contains unsupported characters.';
  }
  if (!/^[A-Za-z0-9\s,.\-/()#]+$/.test(trimmed)) {
    return 'Address can only contain letters, numbers, spaces, and standard address punctuation (, . - / #).';
  }
  if (trimmed.length < 4) return 'Address must be at least 4 characters.';
  if (trimmed.length > 240) return 'Address must be 240 characters or fewer.';
  return undefined;
}

/**
 * Titles (Job Title, Project Title, Resume Title, Announcement Title, Message Subject, etc.).
 */
export function validateTitleText(
  value: string,
  label: string,
  options: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    patternMessage?: string;
  } = {}
): string | undefined {
  const {
    required = true,
    minLength = 2,
    maxLength = 150,
    pattern = /^[A-Za-z0-9\s&.,'()\-/:+–—|]+$/,
    patternMessage = `${label} contains invalid special characters (avoid @, #, $, %, <, >).`,
  } = options;

  const trimmed = value.trim();
  if (!trimmed) return required ? `${label} is required.` : undefined;
  if (CONTROL_CHAR_REGEX.test(trimmed) || HTML_ANGLE_REGEX.test(trimmed)) {
    return `${label} contains unsupported characters.`;
  }
  if (!pattern.test(trimmed)) return patternMessage;
  if (trimmed.length < minLength) return `${label} must be at least ${minLength} characters.`;
  if (trimmed.length > maxLength) return `${label} must be ${maxLength} characters or fewer.`;
  return undefined;
}

/**
 * Technical skill name (permits C++, C#, .NET, Node.js, CI/CD, etc., rejects @, $, %, <, >).
 */
export function validateSkillName(value: string): string | undefined {
  return validateTitleText(value, 'Skill name', {
    required: true,
    minLength: 1,
    maxLength: 60,
    pattern: /^[A-Za-z0-9\s.#+\-/&()]+$/,
    patternMessage: 'Skill name contains invalid characters (avoid @, $, %, <, >).',
  });
}

/**
 * Free-form prose fields (descriptions, bios, notes, feedback, announcement content, messages).
 */
export function validateFreeText(
  value: string,
  label: string,
  options: { required?: boolean; minLength?: number; maxLength?: number } = {}
): string | undefined {
  const { required = true, minLength = 3, maxLength = 2000 } = options;
  const trimmed = value.trim();
  if (!trimmed) return required ? `${label} is required.` : undefined;
  if (CONTROL_CHAR_REGEX.test(trimmed.replace(/\r?\n|\t/g, ' ')) || HTML_ANGLE_REGEX.test(trimmed)) {
    return `${label} cannot contain <, >, or control characters.`;
  }
  if (trimmed.length < minLength) return `${label} must be at least ${minLength} characters.`;
  if (trimmed.length > maxLength) return `${label} must be ${maxLength} characters or fewer.`;
  return undefined;
}

export function validateCredentialId(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (!/^[A-Za-z0-9\-_/]{3,60}$/.test(trimmed)) {
    return 'Credential ID can only contain letters, numbers, hyphens, underscores, and slashes (3–60 characters).';
  }
  return undefined;
}

export function validateAcademicCycle(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Academic cycle is required.';
  if (!/^[A-Za-z0-9\s\-–/]{4,30}$/.test(trimmed)) {
    return 'Academic cycle can only contain letters, numbers, spaces, hyphens, and slashes (e.g., AY 2026-27).';
  }
  return undefined;
}

export function validatePackageLabel(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Display package is required.';
  if (!/^[A-Za-z0-9\s₹$.,\-/+()]{2,40}$/.test(trimmed)) {
    return 'Display package contains invalid characters (e.g., ₹9.0 LPA).';
  }
  return undefined;
}

export function validateTimeText(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Interview time is required.';
  if (
    !/^((0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)|([01]?[0-9]|2[0-3]):[0-5][0-9])$/i.test(trimmed)
  ) {
    return 'Please enter a valid time (e.g., 11:00 AM or 14:30).';
  }
  return undefined;
}

export function validateDate(
  value: string,
  label = 'Date',
  required = true,
  options: { minDate?: string; maxDate?: string; mustBePast?: boolean } = {}
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? `${label} is required.` : undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `Please enter a valid ${label.toLowerCase()}.`;
  }
  const parsed = new Date(`${trimmed}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return `Please enter a valid ${label.toLowerCase()}.`;
  }
  if (options.mustBePast && parsed > new Date()) {
    return `${label} cannot be in the future.`;
  }
  if (options.minDate && trimmed < options.minDate) {
    return `${label} cannot be earlier than ${options.minDate}.`;
  }
  if (options.maxDate && trimmed > options.maxDate) {
    return `${label} cannot be later than ${options.maxDate}.`;
  }
  return undefined;
}

export function validateNumberRange(
  value: number | undefined,
  label: string,
  min: number,
  max: number,
  options: { integer?: boolean; required?: boolean } = {}
): string | undefined {
  const { integer = false, required = true } = options;
  if (value === undefined || value === null || Number.isNaN(value)) {
    return required ? `${label} is required.` : undefined;
  }
  if (!Number.isFinite(value)) return `${label} must be a valid number.`;
  if (integer && !Number.isInteger(value)) return `${label} must be a whole number.`;
  if (value < min || value > max) {
    return `${label} must be between ${min} and ${max}.`;
  }
  return undefined;
}

export function validateCommaSeparatedItems(
  value: string,
  label: string,
  options: { required?: boolean; allowTechSymbols?: boolean } = {}
): string | undefined {
  const { required = false, allowTechSymbols = false } = options;
  const items = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (required && items.length === 0) {
    return `Please enter at least one ${label.toLowerCase()}.`;
  }
  const itemPattern = allowTechSymbols
    ? /^[A-Za-z0-9\s.#+\-/&()]+$/
    : /^[A-Za-z0-9\s&.,'()\-/]+$/;

  for (const item of items) {
    if (!itemPattern.test(item)) {
      return `${label} contains invalid characters in "${item}".`;
    }
  }
  return undefined;
}
