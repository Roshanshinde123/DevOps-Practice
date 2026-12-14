import {
  CertificationItem,
  Drive,
  ProjectItem,
  ResumeVersion,
  SkillItem,
  StudentProfile,
} from '@/types';
import { generateId } from '@/utils/formatters';
import { loadDataset, saveDataset } from './storage';

/**
 * Future Microservice Target: Student Service (:8082)
 * Endpoints: GET/PUT /api/v1/students/me, skills, projects, certifications, resumes
 */
export interface SimulatedResumeAnalysis {
  completenessScore: number;
  detectedSkills: string[];
  missingSkills: string[];
  matchedKeywords: string[];
  suggestions: string[];
  targetDriveTitle?: string;
  matchPercentage?: number;
}

export const mockStudentService = {
  listAllStudents(): StudentProfile[] {
    return loadDataset().students;
  },

  getStudentById(studentId: string): StudentProfile | null {
    return loadDataset().students.find((s) => s.id === studentId) ?? null;
  },

  getProfile(userId: string): StudentProfile | null {
    return loadDataset().students.find((s) => s.userId === userId) ?? null;
  },

  updateProfile(studentId: string, patch: Partial<StudentProfile>): StudentProfile {
    const dataset = loadDataset();
    const existing = dataset.students.find((s) => s.id === studentId);
    if (!existing) throw new Error('Student profile not found.');

    const now = new Date().toISOString();
    const updated: StudentProfile = {
      ...existing,
      ...patch,
      updatedAt: now,
    };

    // Keep user display name & avatar synced across Auth/Demo view
    const updatedUsers = dataset.users.map((u) =>
      u.id === existing.userId
        ? { ...u, name: updated.name, phone: updated.phone, avatarUrl: updated.avatarUrl }
        : u
    );

    saveDataset({
      ...dataset,
      students: dataset.students.map((s) => (s.id === studentId ? updated : s)),
      users: updatedUsers,
    });
    return updated;
  },

  saveSkill(studentId: string, skill: Omit<SkillItem, 'id'> & { id?: string }): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');

    const nextSkills = skill.id
      ? existing.skills.map((item) => (item.id === skill.id ? { ...item, ...skill } : item))
      : [...existing.skills, { ...skill, id: generateId('sk') }];

    return this.updateProfile(studentId, { skills: nextSkills });
  },

  deleteSkill(studentId: string, skillId: string): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');
    return this.updateProfile(studentId, {
      skills: existing.skills.filter((s) => s.id !== skillId),
    });
  },

  saveProject(studentId: string, project: Omit<ProjectItem, 'id'> & { id?: string }): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');

    const nextProjects = project.id
      ? existing.projects.map((item) => (item.id === project.id ? { ...item, ...project } : item))
      : [{ ...project, id: generateId('proj') }, ...existing.projects];

    return this.updateProfile(studentId, { projects: nextProjects });
  },

  deleteProject(studentId: string, projectId: string): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');
    return this.updateProfile(studentId, {
      projects: existing.projects.filter((p) => p.id !== projectId),
    });
  },

  saveCertification(
    studentId: string,
    cert: Omit<CertificationItem, 'id'> & { id?: string }
  ): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');

    const nextCerts = cert.id
      ? existing.certifications.map((item) => (item.id === cert.id ? { ...item, ...cert } : item))
      : [{ ...cert, id: generateId('cert') }, ...existing.certifications];

    return this.updateProfile(studentId, { certifications: nextCerts });
  },

  deleteCertification(studentId: string, certId: string): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');
    return this.updateProfile(studentId, {
      certifications: existing.certifications.filter((c) => c.id !== certId),
    });
  },

  uploadResume(
    studentId: string,
    payload: Omit<ResumeVersion, 'id' | 'uploadedAt'>
  ): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');

    const makePrimary = payload.isPrimary || existing.resumes.length === 0;
    const newResume: ResumeVersion = {
      ...payload,
      id: generateId('res'),
      uploadedAt: new Date().toISOString(),
      isPrimary: makePrimary,
    };

    const nextResumes = [
      newResume,
      ...existing.resumes.map((r) => (makePrimary ? { ...r, isPrimary: false } : r)),
    ];

    return this.updateProfile(studentId, { resumes: nextResumes });
  },

  setPrimaryResume(studentId: string, resumeId: string): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');
    return this.updateProfile(studentId, {
      resumes: existing.resumes.map((r) => ({ ...r, isPrimary: r.id === resumeId })),
    });
  },

  deleteResume(studentId: string, resumeId: string): StudentProfile {
    const existing = this.getStudentById(studentId);
    if (!existing) throw new Error('Student profile not found.');
    let remaining = existing.resumes.filter((r) => r.id !== resumeId);
    if (remaining.length > 0 && !remaining.some((r) => r.isPrimary)) {
      remaining = remaining.map((r, idx) => (idx === 0 ? { ...r, isPrimary: true } : r));
    }
    return this.updateProfile(studentId, { resumes: remaining });
  },

  analyzeResumeSimulated(
    student: StudentProfile,
    targetDrive?: Drive | null,
    customJobDescription?: string
  ): SimulatedResumeAnalysis {
    const studentSkillSet = new Set([
      ...student.skills.map((s) => s.name.toLowerCase()),
      ...student.programmingLanguages.map((s) => s.toLowerCase()),
      ...student.frameworks.map((s) => s.toLowerCase()),
      ...student.toolsList.map((s) => s.toLowerCase()),
    ]);

    const detectedSkills = Array.from(
      new Set([
        ...student.skills.map((s) => s.name),
        ...student.programmingLanguages,
        ...student.frameworks,
      ])
    );

    const referenceSkills = targetDrive
      ? targetDrive.requiredSkills
      : customJobDescription
        ? ['Java', 'TypeScript', 'React', 'Spring Boot', 'MySQL', 'Docker', 'AWS', 'Kubernetes', 'Python'].filter(
            (kw) => customJobDescription.toLowerCase().includes(kw.toLowerCase())
          )
        : ['Java', 'TypeScript', 'React', 'Spring Boot', 'Docker', 'System Design', 'CI/CD'];

    const effectiveRefs = referenceSkills.length > 0 ? referenceSkills : ['Java', 'React', 'SQL', 'Git', 'Docker'];

    const matchedKeywords = effectiveRefs.filter((req) =>
      Array.from(studentSkillSet).some((have) => have.includes(req.toLowerCase()) || req.toLowerCase().includes(have))
    );
    const missingSkills = effectiveRefs.filter((req) => !matchedKeywords.includes(req));

    const matchPercentage = Math.round((matchedKeywords.length / effectiveRefs.length) * 100);
    const hasPrimary = student.resumes.some((r) => r.isPrimary);
    const completenessScore = Math.min(
      100,
      40 +
        (hasPrimary ? 20 : 0) +
        Math.min(20, student.projects.length * 10) +
        Math.min(10, student.certifications.length * 5) +
        (student.linkedinUrl || student.githubUrl ? 10 : 0)
    );

    const suggestions: string[] = [];
    if (!hasPrimary) suggestions.push('Upload and mark a primary PDF resume for one-click drive applications.');
    if (student.projects.length < 2) suggestions.push('Add at least 2 quantified engineering projects with GitHub/live links.');
    if (missingSkills.length > 0) {
      suggestions.push(`Highlight hands-on exposure or projects covering: ${missingSkills.join(', ')}.`);
    }
    if (student.certifications.length === 0) {
      suggestions.push('Include relevant cloud, database, or full-stack certifications to strengthen recruiter screening.');
    }
    if (suggestions.length === 0) {
      suggestions.push('Your resume keywords align well with the target engineering role. Keep metrics quantified.');
    }

    return {
      completenessScore,
      detectedSkills,
      missingSkills,
      matchedKeywords,
      suggestions,
      targetDriveTitle: targetDrive?.jobTitle,
      matchPercentage,
    };
  },
};
