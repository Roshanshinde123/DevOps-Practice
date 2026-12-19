import { beforeEach, describe, expect, it } from 'vitest';
import { clearAllDemoStorage, loadDataset } from '@/services/storage';
import { evaluateStudentTenureEligibility, mockAuthService } from '@/services/mockAuthService';
import { mockCompanyService } from '@/services/mockCompanyService';
import { mockDriveService } from '@/services/mockDriveService';
import { mockApplicationService } from '@/services/mockApplicationService';
import { mockRecruitmentService } from '@/services/mockRecruitmentService';
import { mockStudentService } from '@/services/mockStudentService';
import { mockReportService } from '@/services/mockReportService';
import { mockNotificationService } from '@/services/mockNotificationService';
import { mockCoordinationService } from '@/services/mockCoordinationService';

describe('MITAOE Placement Portal – Cross-Role Business Workflow & Guardrails', () => {
  beforeEach(() => {
    clearAllDemoStorage();
  });

  it('verifies seed dataset counts and relational referential integrity', () => {
    const ds = loadDataset();
    expect(ds.students).toHaveLength(12);
    expect(ds.companies).toHaveLength(4);
    expect(ds.drives.length).toBeGreaterThanOrEqual(6);
    expect(ds.applications).toHaveLength(15);
    expect(ds.interviews).toHaveLength(5);
    expect(ds.offers).toHaveLength(3);
    expect(ds.notifications).toHaveLength(13);
    expect(ds.departments).toHaveLength(6);
    expect(ds.auditLogs).toHaveLength(20);

    // Ensure passwords are never serialized in stored dataset objects
    const serializedDataset = JSON.stringify(ds);
    expect(serializedDataset).not.toContain('"password"');

    const studentIds = new Set(ds.students.map((s) => s.id));
    const driveIds = new Set(ds.drives.map((d) => d.id));
    const companyIds = new Set(ds.companies.map((c) => c.id));
    ds.applications.forEach((a) => {
      expect(studentIds.has(a.studentId)).toBe(true);
      expect(driveIds.has(a.driveId)).toBe(true);
      expect(companyIds.has(a.companyId)).toBe(true);
    });
  });

  it('validates all five institutional accounts and blocks invalid credentials or inactive users', () => {
    const bad = mockAuthService.login('student@mitaoe.test', 'WrongPass');
    expect(bad.success).toBe(false);

    const inactive = mockAuthService.login('pranjal.shinde@student.mitaoe.test', 'Student@123');
    expect(inactive.success).toBe(false);
    expect(inactive.error).toMatch(/inactive/i);

    const stu = mockAuthService.login('student@mitaoe.test', 'Student@123');
    expect(stu.success).toBe(true);
    expect(stu.user?.role).toBe('STUDENT');

    const fac = mockAuthService.login('faculty@mitaoe.test', 'Faculty@123');
    expect(fac.success).toBe(true);
    expect(fac.user?.role).toBe('FACULTY');

    const rec = mockAuthService.login('recruiter@mitaoe.test', 'Recruiter@123');
    expect(rec.success).toBe(true);
    expect(rec.user?.role).toBe('RECRUITER');

    const tpo = mockAuthService.login('tpo@mitaoe.test', 'TPO@123');
    expect(tpo.success).toBe(true);
    expect(tpo.user?.role).toBe('TPO');

    const adm = mockAuthService.login('admin@mitaoe.test', 'Admin@123');
    expect(adm.success).toBe(true);
    expect(adm.user?.role).toBe('SUPER_ADMIN');
  });

  it('enforces eligibility rules including Verification Required, branch, CGPA, and backlogs', () => {
    const drives = mockDriveService.getPublishedDrives();
    const sdeDrive = drives.find((d) => d.id === 'drive-1')!;
    const mechEntcDrive = drives.find((d) => d.id === 'drive-3')!;

    const vedansh = mockStudentService.getStudentById('stu-1')!;
    expect(mockDriveService.evaluateEligibility(vedansh, sdeDrive).status).toBe('ELIGIBLE');
    expect(mockDriveService.evaluateEligibility(vedansh, mechEntcDrive).status).toBe('NOT_ELIGIBLE');

    const ishaWithBacklog = mockStudentService.getStudentById('stu-6')!;
    expect(mockDriveService.evaluateEligibility(ishaWithBacklog, sdeDrive).status).toBe('NOT_ELIGIBLE');

    const unverifiedStudent = mockStudentService.getStudentById('stu-11')!;
    expect(mockDriveService.evaluateEligibility(unverifiedStudent, sdeDrive).status).toBe(
      'VERIFICATION_REQUIRED'
    );
  });

  it('supports student profile, skill, project, resume, and simulated analysis CRUD', () => {
    const vedansh = mockStudentService.getStudentById('stu-1')!;
    mockStudentService.saveSkill(vedansh.id, {
      name: 'Kubernetes',
      category: 'Tools',
      proficiency: 'Intermediate',
    });
    mockStudentService.saveProject(vedansh.id, {
      title: 'Placement Workflow Tester',
      description: 'Automated test suite',
      technologies: ['TypeScript', 'Vitest'],
      duration: 'Dec 2026',
    });
    mockStudentService.uploadResume(vedansh.id, {
      title: 'Cloud Resume v3',
      fileName: 'Vedansh_Cloud_v3.pdf',
      fileSizeLabel: '180 KB',
      isPrimary: true,
      targetRole: 'Cloud Engineer',
    });

    const updated = mockStudentService.getStudentById('stu-1')!;
    expect(updated.skills.some((s) => s.name === 'Kubernetes')).toBe(true);
    expect(updated.projects.some((p) => p.title === 'Placement Workflow Tester')).toBe(true);
    expect(updated.resumes.find((r) => r.isPrimary)?.title).toBe('Cloud Resume v3');

    const sdeDrive = mockDriveService.getDriveById('drive-1')!;
    const analysis = mockStudentService.analyzeResumeSimulated(updated, sdeDrive);
    expect(analysis.completenessScore).toBeGreaterThan(70);
    expect(analysis.matchPercentage).toBeGreaterThan(50);
  });

  it('enforces recruiter data isolation and admin-only user governance', () => {
    const rec1 = mockAuthService.login('recruiter@mitaoe.test', 'Recruiter@123').user!;
    const stu1 = mockAuthService.login('student@mitaoe.test', 'Student@123').user!;
    const adm1 = mockAuthService.login('admin@mitaoe.test', 'Admin@123').user!;

    // Recruiter 1 (comp-1) cannot update applications belonging to comp-2 (app-6)
    expect(() =>
      mockApplicationService.updateApplicationStatus(rec1, 'app-6', 'Shortlisted')
    ).toThrow(/Forbidden/);

    // Student cannot deactivate users
    expect(() => mockAuthService.updateUserStatus(stu1, 'usr-stu-2', 'Inactive')).toThrow(
      /Forbidden/
    );

    // Super Admin can deactivate and reactivate a demo user
    const deactivated = mockAuthService.updateUserStatus(adm1, 'usr-stu-2', 'Inactive');
    expect(deactivated.status).toBe('Inactive');
    const reactivated = mockAuthService.updateUserStatus(adm1, 'usr-stu-2', 'Active');
    expect(reactivated.status).toBe('Active');
  });

  it('supports Faculty verification, assessment, recommendation, student signup, and company registration', () => {
    const fac = mockAuthService.login('faculty@mitaoe.test', 'Faculty@123').user!;
    mockCoordinationService.verifyStudentAcademics(fac, 'stu-11', true, 'Transcripts verified.');
    expect(mockStudentService.getStudentById('stu-11')?.academicVerified).toBe(true);

    const asmt = mockCoordinationService.saveSkillAssessment(fac, {
      studentId: 'stu-11',
      readinessRating: 'Placement Ready',
      technicalScore: 8,
      comments: 'Ready for campus software drives.',
    });
    expect(asmt.technicalScore).toBe(8);

    const rec = mockCoordinationService.createRecommendation(fac, {
      studentId: 'stu-11',
      driveId: 'drive-1',
      note: 'Strong DSA and backend project skills.',
    });
    expect(rec.status).toBe('Recommended');

    const tpo = mockAuthService.login('tpo@mitaoe.test', 'TPO@123').user!;
    mockCoordinationService.markRecommendationReviewed(tpo, rec.id);
    expect(
      loadDataset().recommendations.find((r) => r.id === rec.id)?.status
    ).toBe('Reviewed by TPO');

    // Student self-registration
    const signupRes = mockAuthService.registerStudent({
      name: 'Riya Sharma',
      email: 'riya.sharma@mitaoe.test',
      password: 'Password@123',
      prn: 'MITAOE2027CS099',
      branch: 'Computer Engineering',
      department: 'School of Computer Engineering & Technology',
      graduationYear: 2027,
    });
    expect(signupRes.success).toBe(true);
    expect(signupRes.user?.role).toBe('STUDENT');

    // Separate pending company registration request
    const pendingComp = mockAuthService.submitCompanyRegistrationRequest({
      companyName: 'Alandi Cloud Works',
      industry: 'Enterprise SaaS',
      website: 'https://alandicloud.example.test',
      headquarters: 'Pune, Maharashtra',
      companySize: '201-500 employees',
      hrLeadName: 'Meera Joshi',
      contactEmail: 'meera@alandicloud.example.test',
      contactPhone: '+91 9822001122',
      description: 'Cloud infrastructure engineering partner.',
    });
    expect(pendingComp.verificationStatus).toBe('Pending');
    expect(pendingComp.accountStatus).toBe('Inactive');
    const createdRecruiter = loadDataset().users.find(
      (u) => u.id === pendingComp.recruiterUserId
    );
    expect(createdRecruiter?.status).toBe('Inactive');
  });

  it('executes complete 8-step cross-role placement lifecycle with rule enforcement', () => {
    // STEP 1: RECRUITER submits verification, creates draft drive & submits for approval
    const recruiter = mockAuthService.login('recruiter@mitaoe.test', 'Recruiter@123').user!;
    const company = mockCompanyService.getCompanyForRecruiter(recruiter.id)!;
    expect(company.verificationStatus).toBe('Not Submitted');

    const pendingComp = mockCompanyService.submitVerification(
      recruiter,
      company.id,
      'Submitted AY 2026-27 documents'
    );
    expect(pendingComp.verificationStatus).toBe('Pending');

    const newDrive = mockDriveService.createDrive(
      recruiter,
      company.id,
      {
        jobTitle: 'Cloud Platform Associate',
        jobDescription: 'Build Spring Boot and React cloud tooling.',
        jobType: 'Full-Time',
        location: 'Pune',
        openings: 5,
        packageLpa: 10.0,
        packageLabel: '₹10.0 LPA',
        eligibleBranches: ['Computer Engineering', 'Information Technology'],
        minimumCgpa: 7.5,
        maximumBacklogs: 0,
        graduationYear: 2027,
        requiredSkills: ['Java', 'React', 'TypeScript'],
        applicationDeadline: '2027-03-30',
        selectionProcess: 'Assessment -> Technical -> HR',
        recruitmentRounds: ['Assessment', 'Technical Interview', 'HR Interview'],
        instructions: 'Carry MITAOE ID.',
      },
      false
    );
    expect(newDrive.status).toBe('Draft');

    const submittedDrive = mockDriveService.submitDriveForApproval(recruiter, newDrive.id);
    expect(submittedDrive.status).toBe('Pending Approval');

    // Recruiter cannot approve their own drive
    expect(() =>
      mockDriveService.reviewDriveByTpo(recruiter, newDrive.id, 'Published', 'Self approve')
    ).toThrow(/Forbidden/);

    // STEP 2: TPO verifies rule blocks publish before company verification, then verifies & publishes
    const tpo = mockAuthService.login('tpo@mitaoe.test', 'TPO@123').user!;
    expect(() =>
      mockDriveService.reviewDriveByTpo(tpo, newDrive.id, 'Published', 'Premature publish')
    ).toThrow(/Verify the company first/);

    const verifiedComp = mockCompanyService.reviewVerification(
      tpo,
      company.id,
      'Verified',
      'Verified by TPO'
    );
    expect(verifiedComp.verificationStatus).toBe('Verified');

    const publishedDrive = mockDriveService.reviewDriveByTpo(
      tpo,
      newDrive.id,
      'Published',
      'Approved and published'
    );
    expect(publishedDrive.status).toBe('Published');

    // STEP 3: STUDENT checks eligibility, applies, and duplicate apply is prevented
    const stuUser = mockAuthService.login('student@mitaoe.test', 'Student@123').user!;
    const vedansh = mockStudentService.getProfile(stuUser.id)!;
    const app = mockApplicationService.applyForDrive(stuUser, vedansh.id, publishedDrive.id);
    expect(app.status).toBe('Applied');

    expect(() =>
      mockApplicationService.applyForDrive(stuUser, vedansh.id, publishedDrive.id)
    ).toThrow(/Duplicate application prevented/);

    // STEP 4: RECRUITER shortlists student & schedules interview
    const shortlisted = mockApplicationService.updateApplicationStatus(
      recruiter,
      app.id,
      'Shortlisted',
      'Cleared screening'
    );
    expect(shortlisted.status).toBe('Shortlisted');

    const interview = mockRecruitmentService.scheduleInterview(recruiter, {
      applicationId: app.id,
      roundName: 'Technical Interview',
      roundNumber: 2,
      date: '2026-12-20',
      time: '10:00 AM',
      mode: 'Online',
      locationOrLink: 'https://meet.nexoracloud.example.test/vedansh',
      instructions: 'Live coding round',
    });
    expect(interview.status).toBe('Scheduled');

    // STEP 5: STUDENT receives notification and sees scheduled interview
    const stuNotifs = mockNotificationService.listForUser(stuUser.id);
    expect(stuNotifs.some((n) => n.category === 'INTERVIEW')).toBe(true);
    const stuInterviews = mockRecruitmentService.listInterviewsForStudent(vedansh.id);
    expect(stuInterviews.some((i) => i.id === interview.id)).toBe(true);

    // STEP 6: RECRUITER records interview result, selects student & publishes offer
    const completedInt = mockRecruitmentService.recordInterviewResult(
      recruiter,
      interview.id,
      'Cleared',
      'Excellent Spring Boot & React architecture'
    );
    expect(completedInt.outcome).toBe('Cleared');

    const offer = mockRecruitmentService.publishOffer(recruiter, {
      applicationId: app.id,
      jobRole: 'Cloud Platform Associate',
      packageLpa: 10.0,
      packageLabel: '₹10.0 LPA',
      joiningDate: '2027-07-01',
      location: 'Pune',
      offerDate: '2026-12-22',
      offerDetails: 'Full-Time Offer',
    });
    expect(offer.status).toBe('Released');

    // STEP 7: STUDENT accepts the offer
    const acceptedOffer = mockRecruitmentService.respondToOffer(stuUser, offer.id, 'Accepted');
    expect(acceptedOffer.status).toBe('Accepted');

    // STEP 8: TPO verifies updated placement reports reflect new offer & package
    const summary = mockReportService.getPlacementSummary();
    expect(summary.totalOffers).toBe(4);
    expect(summary.acceptedOffers).toBe(2);
    expect(summary.highestPackageLpa).toBe(10.0);

    // Reset restores defaults cleanly
    clearAllDemoStorage();
    const resetSummary = mockReportService.getPlacementSummary();
    expect(resetSummary.totalOffers).toBe(3);
    expect(resetSummary.acceptedOffers).toBe(1);
  });

  it('blocks personal/campus emails on company registration and enforces student lifecycle statuses', () => {
    expect(() =>
      mockAuthService.submitCompanyRegistrationRequest({
        companyName: 'Fake Personal Co',
        industry: 'Software',
        website: 'https://fakepersonal.example.test',
        headquarters: 'Pune',
        companySize: '1–50 employees',
        hrLeadName: 'Test Person',
        contactEmail: 'someone@gmail.com',
        contactPhone: '+91 9822001122',
        description: 'Should fail personal domain check.',
      })
    ).toThrow(/personal email domains/i);

    expect(() =>
      mockAuthService.submitCompanyRegistrationRequest({
        companyName: 'Campus Spoof Co',
        industry: 'Software',
        website: 'https://campusspoof.example.test',
        headquarters: 'Pune',
        companySize: '1–50 employees',
        hrLeadName: 'Test Person',
        contactEmail: 'student@mitaoe.ac.in',
        contactPhone: '+91 9822001122',
        description: 'Should fail campus domain block.',
      })
    ).toThrow(/campus domains/i);

    // TPO can block & unblock/reactivate student accounts while recording reason and history
    const tpo = mockAuthService.login('tpo@mitaoe.test', 'TPO@123').user!;
    const blockedRes = mockAuthService.updateStudentAccountStatus(tpo, 'stu-1', {
      status: 'Blocked',
      reason: 'Disciplinary placement freeze',
    });
    expect(blockedRes.user.status).toBe('Blocked');
    expect(blockedRes.user.statusHistory?.[0]?.reason).toBe('Disciplinary placement freeze');

    const blockedLogin = mockAuthService.login('student@mitaoe.test', 'Student@123');
    expect(blockedLogin.success).toBe(false);
    expect(blockedLogin.error).toMatch(/blocked/i);

    mockAuthService.updateStudentAccountStatus(tpo, 'stu-1', {
      status: 'Active',
      reason: 'Cleared by TPO review',
    });
    expect(mockAuthService.login('student@mitaoe.test', 'Student@123').success).toBe(true);

    // 4-year programme expiry check identifies 2026 graduated cohort (stu-10 Tanvi Sawant)
    const expiredStu = mockStudentService.getStudentById('stu-10')!;
    expect(evaluateStudentTenureEligibility(expiredStu, new Date('2026-12-14')).isExpired).toBe(
      true
    );
    const expiryRun = mockAuthService.flagOrDeactivateExpiredStudents(tpo);
    expect(expiryRun.updatedCount).toBeGreaterThanOrEqual(1);
    expect(expiryRun.updatedNames).toContain('Tanvi Sawant');

    // Faculty registration requires @mitaoe.ac.in and logs in cleanly
    const badFac = mockAuthService.registerFaculty({
      name: 'Prof Rajesh Kulkarni',
      employeeId: 'FAC2026CS01',
      email: 'rajesh@gmail.com',
      branch: 'Computer Engineering',
      designation: 'Faculty Coordinator',
      phone: '+91 98230 12345',
      password: 'Password@123',
    });
    expect(badFac.success).toBe(false);

    const goodFac = mockAuthService.registerFaculty({
      name: 'Prof Rajesh Kulkarni',
      employeeId: 'FAC2026CS01',
      email: 'rajesh.kulkarni@mitaoe.ac.in',
      branch: 'Computer Engineering',
      designation: 'Faculty Coordinator',
      phone: '+91 98230 12345',
      password: 'Password@123',
    });
    expect(goodFac.success).toBe(true);
    expect(goodFac.user?.role).toBe('FACULTY');
  });
});
