import {
  AnnouncementItem,
  DepartmentInfo,
  FacultyAssessment,
  PlacementRecommendation,
  PortalMessage,
} from '@/types';

export const INITIAL_ASSESSMENTS: FacultyAssessment[] = [
  {
    id: 'asmt-1',
    studentId: 'stu-1',
    facultyUserId: 'usr-fac-1',
    facultyName: 'Dr. Amit Patil',
    readinessRating: 'Placement Ready',
    technicalScore: 9,
    comments: 'Strong full-stack Spring Boot & React architecture skills; consistent semester SGPA.',
    assessedAt: '2026-11-22T11:30:00.000Z',
  },
  {
    id: 'asmt-2',
    studentId: 'stu-2',
    facultyUserId: 'usr-fac-1',
    facultyName: 'Dr. Amit Patil',
    readinessRating: 'Placement Ready',
    technicalScore: 10,
    comments: 'Honors AI track topper; ready for product engineering and backend system design drives.',
    assessedAt: '2026-11-20T14:15:00.000Z',
  },
  {
    id: 'asmt-3',
    studentId: 'stu-6',
    facultyUserId: 'usr-fac-1',
    facultyName: 'Dr. Amit Patil',
    readinessRating: 'Needs Technical Prep',
    technicalScore: 6,
    comments: 'Solid frontend React portfolio; advise prioritizing Sem 5 Theory of Computation backlog clearance.',
    assessedAt: '2026-11-25T16:00:00.000Z',
  },
];

export const INITIAL_RECOMMENDATIONS: PlacementRecommendation[] = [
  {
    id: 'rec-1',
    studentId: 'stu-1',
    driveId: 'drive-1',
    facultyUserId: 'usr-fac-1',
    facultyName: 'Dr. Amit Patil',
    note: 'Recommended for Nexora Cloud Platform SDE drive based on distributed systems capstone.',
    status: 'Recommended',
    createdAt: '2026-11-23T10:00:00.000Z',
  },
  {
    id: 'rec-2',
    studentId: 'stu-2',
    driveId: 'drive-1',
    facultyUserId: 'usr-fac-1',
    facultyName: 'Dr. Amit Patil',
    note: 'Top Honors AI & backend candidate in Computer Engineering 2027 batch.',
    status: 'Reviewed by TPO',
    createdAt: '2026-11-20T15:00:00.000Z',
  },
];

export const INITIAL_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-1',
    title: 'AY 2026–27 Winter Campus Placement Schedule',
    content:
      'All eligible B.Tech 2027 students must keep their primary PDF resume and Sem 6 academic records updated before applying to published campus drives.',
    audience: 'ALL',
    authorName: 'Dr. Rajendra Patil',
    authorRole: 'TPO',
    createdAt: '2026-12-01T09:30:00.000Z',
  },
  {
    id: 'ann-2',
    title: 'School of Computer Engineering – Mock Technical Panel',
    content:
      'Department faculty coordinators will conduct system design and Java DSA mock interviews for Computer & IT students in Lab 302 this Saturday.',
    audience: 'STUDENT',
    authorName: 'Dr. Amit Patil',
    authorRole: 'FACULTY',
    createdAt: '2026-12-02T11:00:00.000Z',
  },
  {
    id: 'ann-3',
    title: 'Corporate Verification Checklist for Campus Recruiters',
    content:
      'Recruiters are requested to submit corporate verification details under Company Profile so TPO can approve and publish upcoming drives.',
    audience: 'RECRUITER',
    authorName: 'Dr. Rajendra Patil',
    authorRole: 'TPO',
    createdAt: '2026-11-29T10:15:00.000Z',
  },
];

export const INITIAL_MESSAGES: PortalMessage[] = [
  {
    id: 'msg-1',
    senderUserId: 'usr-tpo-1',
    senderName: 'Dr. Rajendra Patil',
    senderRole: 'TPO',
    recipientUserId: 'usr-rec-1',
    recipientName: 'Priya Nair',
    subject: 'AY 2026–27 Nexora Verification Reminder',
    body: 'Hello Priya, please submit your updated AY 2026–27 verification profile when ready so we can approve new SRE & SDE drives promptly.',
    isRead: false,
    createdAt: '2026-12-02T14:30:00.000Z',
  },
  {
    id: 'msg-2',
    senderUserId: 'usr-fac-1',
    senderName: 'Dr. Amit Patil',
    senderRole: 'FACULTY',
    recipientUserId: 'usr-tpo-1',
    recipientName: 'Dr. Rajendra Patil',
    subject: 'Computer Engineering Academic Verification Batch Update',
    body: 'Completed transcript review for 2027 Computer Engineering cohort. Yashvardhan Kale lateral transfer transcript is still pending official mark sheet.',
    isRead: false,
    createdAt: '2026-12-03T10:10:00.000Z',
  },
  {
    id: 'msg-3',
    senderUserId: 'usr-tpo-1',
    senderName: 'Dr. Rajendra Patil',
    senderRole: 'TPO',
    recipientUserId: 'usr-stu-1',
    recipientName: 'Vedansh Mahajan',
    subject: 'Interview Room Confirmation – Kinetix Robotics',
    body: 'Your Technical Architecture round with Kinetix Robotics is confirmed in MITAOE Placement Wing Room B-204. Please arrive 15 minutes early.',
    isRead: false,
    createdAt: '2026-12-02T16:00:00.000Z',
  },
];

export const INITIAL_DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'dept-comp',
    name: 'Computer Engineering',
    school: 'School of Computer Engineering & Technology',
    hodOrCoordinator: 'Dr. Amit Patil',
    intakeCapacity: 180,
    activeBatch: 2027,
  },
  {
    id: 'dept-it',
    name: 'Information Technology',
    school: 'School of Computer Engineering & Technology',
    hodOrCoordinator: 'Prof. Madhuri Chavan',
    intakeCapacity: 120,
    activeBatch: 2027,
  },
  {
    id: 'dept-entc',
    name: 'Electronics & Telecommunication',
    school: 'School of Electrical Engineering',
    hodOrCoordinator: 'Dr. S. Kulkarni',
    intakeCapacity: 120,
    activeBatch: 2027,
  },
  {
    id: 'dept-mech',
    name: 'Mechanical Engineering',
    school: 'School of Mechanical & Civil Engineering',
    hodOrCoordinator: 'Prof. R. Deshpande',
    intakeCapacity: 120,
    activeBatch: 2027,
  },
  {
    id: 'dept-chem',
    name: 'Chemical Engineering',
    school: 'School of Chemical Engineering',
    hodOrCoordinator: 'Dr. P. Shewale',
    intakeCapacity: 60,
    activeBatch: 2027,
  },
  {
    id: 'dept-civil',
    name: 'Civil Engineering',
    school: 'School of Mechanical & Civil Engineering',
    hodOrCoordinator: 'Prof. N. Mate',
    intakeCapacity: 60,
    activeBatch: 2026,
  },
];
