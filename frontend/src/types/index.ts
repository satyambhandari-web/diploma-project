export type UserRole = 'super_admin' | 'dept_admin' | 'faculty' | 'student';

export interface Department {
  _id: string;
  code: string;
  name: string;
  shortDescription: string;
  description: string;
  vision: string;
  mission: string[];
  hodName?: string;
  intake: number;
  laboratories: { name: string; description: string }[];
  achievements: string[];
  isActive: boolean;
  studentCount?: number;
  facultyCount?: number;
  subjectCount?: number;
  materialCount?: number;
}

export interface StudentProfile {
  _id: string;
  enrollmentNo: string;
  rollNo: string;
  department: Department;
  semester: number;
  academicYear: string;
  status: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: Department;
  phone?: string;
  avatar?: string;
  notificationPreferences?: {
    email: boolean;
    notices: boolean;
    assignments: boolean;
    exams: boolean;
  };
  studentProfile?: StudentProfile | null;
}

export interface Subject {
  _id: string;
  code: string;
  name: string;
  department: Department;
  semester: number;
  credits: number;
  description: string;
  faculty?: { user?: { name: string; email: string } };
}

export interface StudyMaterial {
  _id: string;
  title: string;
  description: string;
  category: string;
  department: Department;
  semester: number;
  subject?: { _id: string; code: string; name: string };
  fileUrl: string;
  fileName: string;
  fileSize: number;
  createdAt: string;
}

export interface Assignment {
  _id: string;
  title: string;
  description: string;
  department: Department;
  semester: number;
  subject?: { _id: string; code: string; name: string };
  dueDate: string;
  maxMarks: number;
  allowLateSubmission: boolean;
  submission?: {
    _id: string;
    fileUrl: string;
    fileName: string;
    status: string;
    marks?: number;
    feedback?: string;
    submittedAt: string;
  } | null;
}

export interface Notice {
  _id: string;
  title: string;
  content: string;
  category: string;
  department?: Department;
  isPublic: boolean;
  isPinned: boolean;
  createdAt: string;
}

export interface ExamTimetable {
  _id: string;
  examName: string;
  term: string;
  department: Department;
  semester: number;
  subject?: { _id: string; code: string; name: string };
  examDate: string;
  startTime: string;
  endTime: string;
  venue: string;
}
