import { StudentProfile } from '@/types';

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDate(isoOrYmd?: string): string {
  if (!isoOrYmd) return '—';
  const parsed = new Date(isoOrYmd);
  if (Number.isNaN(parsed.getTime())) return isoOrYmd;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function calculateProfileCompletion(student: StudentProfile): {
  percentage: number;
  missingItems: string[];
} {
  const checks: Array<{ ok: boolean; label: string; weight: number }> = [
    { ok: Boolean(student.name && student.prn && student.phone && student.address), label: 'Personal contact details', weight: 15 },
    { ok: Boolean(student.cgpa > 0 && student.branch && student.graduationYear), label: 'Academic profile', weight: 15 },
    { ok: student.academicVerified, label: 'TPO academic verification', weight: 10 },
    { ok: student.skills.length >= 3, label: 'At least 3 categorized skills', weight: 15 },
    { ok: student.projects.length >= 1, label: 'At least 1 engineering project', weight: 15 },
    { ok: student.certifications.length >= 1, label: 'At least 1 certification', weight: 10 },
    { ok: student.resumes.some((r) => r.isPrimary), label: 'Primary PDF resume uploaded', weight: 15 },
    { ok: Boolean(student.linkedinUrl || student.githubUrl), label: 'LinkedIn or GitHub profile link', weight: 5 },
  ];

  const earned = checks.reduce((acc, c) => (c.ok ? acc + c.weight : acc), 0);
  const missingItems = checks.filter((c) => !c.ok).map((c) => c.label);
  return { percentage: Math.min(100, earned), missingItems };
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}
