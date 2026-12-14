import { describe, expect, it } from 'vitest';
import {
  validateAcademicCycle,
  validateAddress,
  validateCommaSeparatedItems,
  validateConfirmPassword,
  validateCorporateEmail,
  validateCredentialId,
  validateDate,
  validateEmail,
  validateFacultyId,
  validateFreeText,
  validateLocation,
  validateLoginPassword,
  validateMitaoeLoginEmail,
  validateNewPassword,
  validateNumberRange,
  validateOrganizationText,
  validateOtpCode,
  validatePackageLabel,
  validatePersonName,
  validatePhone,
  validatePrn,
  validateSkillName,
  validateStudentInstitutionalEmail,
  validateTimeText,
  validateTitleText,
  validateUrl,
} from '@/utils/validation';

describe('Input Validation Utilities', () => {
  it('validates person names strictly (letters and spaces only)', () => {
    expect(validatePersonName('Vedansh Mahajan')).toBeUndefined();
    expect(validatePersonName('Aarav Deshmukh')).toBeUndefined();

    expect(validatePersonName('')).toBeDefined();
    expect(validatePersonName('   ')).toBeDefined();
    expect(validatePersonName('A')).toBeDefined();
    expect(validatePersonName('Vedansh123')).toMatch(/letters and spaces/i);
    expect(validatePersonName('Vedansh@Mahajan')).toMatch(/letters and spaces/i);
    expect(validatePersonName('Vedansh#1')).toMatch(/letters and spaces/i);
    expect(validatePersonName('User$Name%')).toMatch(/letters and spaces/i);
    expect(validatePersonName('Dr. Amit Patil')).toMatch(/letters and spaces/i);
  });

  it('validates emails accurately', () => {
    expect(validateEmail('student@mitaoe.test')).toBeUndefined();
    expect(validateEmail('name@mitaoe.ac.in')).toBeUndefined();

    expect(validateEmail('')).toBeDefined();
    expect(validateEmail('invalid-email')).toBeDefined();
    expect(validateEmail('user@domain')).toBeDefined();
    expect(validateEmail('user name@mitaoe.ac.in')).toBeDefined();
  });

  it('validates login vs new passwords without breaking seeded accounts', () => {
    expect(validateLoginPassword('TPO@123')).toBeUndefined();
    expect(validateLoginPassword('Student@123')).toBeUndefined();
    expect(validateLoginPassword('')).toBeDefined();

    expect(validateNewPassword('Mitaoe@123')).toBeUndefined();
    expect(validateNewPassword('short')).toBeDefined();
    expect(validateNewPassword('pass with space')).toBeDefined();
    expect(validateConfirmPassword('Password@123', 'Password@123')).toBeUndefined();
    expect(validateConfirmPassword('Password@123', 'Mismatch@123')).toBeDefined();
  });

  it('validates PRN, phone, and URL fields', () => {
    expect(validatePrn('202301040042')).toBeUndefined();
    expect(validatePrn('MITAOE2027CS099')).toBeUndefined();
    expect(validatePrn('1234')).toBeDefined();
    expect(validatePrn('2023@0104')).toBeDefined();

    expect(validatePhone('')).toBeUndefined();
    expect(validatePhone('+91 98220 11401')).toBeUndefined();
    expect(validatePhone('9822011401')).toBeUndefined();
    expect(validatePhone('abc1234567')).toBeDefined();
    expect(validatePhone('12345')).toBeDefined();

    expect(validateUrl('', 'Website', false)).toBeUndefined();
    expect(validateUrl('https://mitaoe.ac.in', 'Website', true)).toBeUndefined();
    expect(validateUrl('ftp://mitaoe.ac.in', 'Website', true)).toBeDefined();
    expect(validateUrl('not-a-url', 'Website', true)).toBeDefined();
  });

  it('validates domain-specific text, numeric, and date fields', () => {
    expect(validateOrganizationText('Nexora Cloud Systems', 'Company name')).toBeUndefined();
    expect(validateOrganizationText('Comp@ny#1', 'Company name')).toBeDefined();

    expect(validateLocation('Hinjewadi Phase II, Pune')).toBeUndefined();
    expect(validateLocation('Pune$#')).toBeDefined();

    expect(validateAddress('Plot 14, Indrayani Nagar, Pune - 412105')).toBeUndefined();
    expect(validateAddress('<script>alert(1)</script>')).toBeDefined();

    expect(validateTitleText('Associate Full-Stack Engineer', 'Job title')).toBeUndefined();
    expect(validateTitleText('Job @ Home $100%', 'Job title')).toBeDefined();

    expect(validateSkillName('C++')).toBeUndefined();
    expect(validateSkillName('C#')).toBeUndefined();
    expect(validateSkillName('React@18$')).toBeDefined();

    expect(validateFreeText('Valid description text.', 'Description')).toBeUndefined();
    expect(validateFreeText('   ', 'Description')).toBeDefined();
    expect(validateFreeText('Hello <script>', 'Description')).toBeDefined();

    expect(validateCredentialId('AWS-CCP-2026-8410')).toBeUndefined();
    expect(validateCredentialId('AWS CCP @1')).toBeDefined();

    expect(validateAcademicCycle('AY 2026-27')).toBeUndefined();
    expect(validateAcademicCycle('AY@2026$')).toBeDefined();

    expect(validatePackageLabel('₹9.0 LPA')).toBeUndefined();
    expect(validatePackageLabel('9.0@LPA#')).toBeDefined();

    expect(validateTimeText('11:00 AM')).toBeUndefined();
    expect(validateTimeText('14:30')).toBeUndefined();
    expect(validateTimeText('25:99')).toBeDefined();

    expect(validateDate('2026-12-14', 'Interview date', true)).toBeUndefined();
    expect(validateDate('', 'Interview date', true)).toBeDefined();
    expect(validateDate('2026-12-10', 'Joining date', true, { minDate: '2026-12-15' })).toBeDefined();

    expect(validateNumberRange(8.64, 'CGPA', 0, 10)).toBeUndefined();
    expect(validateNumberRange(10.5, 'CGPA', 0, 10)).toBeDefined();
    expect(validateNumberRange(2.5, 'Backlogs', 0, 10, { integer: true })).toBeDefined();

    expect(
      validateCommaSeparatedItems('Java, TypeScript, C++', 'Skills', {
        required: true,
        allowTechSymbols: true,
      })
    ).toBeUndefined();
    expect(
      validateCommaSeparatedItems('Java, @bad$', 'Skills', {
        required: true,
        allowTechSymbols: true,
      })
    ).toBeDefined();
  });

  it('enforces corporate vs student email domain policies and OTP format', () => {
    expect(validateStudentInstitutionalEmail('riya.sharma@mitaoe.ac.in')).toBeUndefined();
    expect(validateStudentInstitutionalEmail('student@mitaoe.test')).toBeUndefined();
    expect(validateStudentInstitutionalEmail('student@gmail.com')).toBeDefined();

    expect(validateCorporateEmail('hr@nexora-tech.com')).toBeUndefined();
    expect(validateCorporateEmail('hr@gmail.com')).toMatch(/personal email domains/i);
    expect(validateCorporateEmail('user@yahoo.co.in')).toMatch(/personal email domains/i);
    expect(validateCorporateEmail('student@mitaoe.ac.in')).toMatch(/campus domains/i);
    expect(validateCorporateEmail('student@mitaoe.test')).toMatch(/campus domains/i);

    expect(validateOtpCode('123456')).toBeUndefined();
    expect(validateOtpCode('12345')).toBeDefined();
    expect(validateOtpCode('12ab56')).toBeDefined();

    expect(validateMitaoeLoginEmail('student@mitaoe.ac.in')).toBeUndefined();
    expect(validateMitaoeLoginEmail('student@mitaoe.test')).toMatch(/@mitaoe\.ac\.in/i);
    expect(validateMitaoeLoginEmail('user@gmail.com')).toMatch(/@mitaoe\.ac\.in/i);

    expect(validateFacultyId('FAC2026CS01')).toBeUndefined();
    expect(validateFacultyId('ab')).toBeDefined();
  });
});
