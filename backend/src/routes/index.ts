import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';
import * as authCtrl from '../controllers/authController';
import * as deptCtrl from '../controllers/departmentController';
import * as studentCtrl from '../controllers/studentController';
import * as facultyCtrl from '../controllers/facultyController';
import * as academicCtrl from '../controllers/academicController';
import * as materialCtrl from '../controllers/materialController';
import * as assignCtrl from '../controllers/assignmentController';
import * as noticeCtrl from '../controllers/noticeController';
import * as notifCtrl from '../controllers/notificationController';
import * as examCtrl from '../controllers/examController';
import * as enquiryCtrl from '../controllers/enquiryController';
import * as analyticsCtrl from '../controllers/analyticsController';
import * as aiCtrl from '../controllers/aiController';
import * as settingsCtrl from '../controllers/settingsController';

const router = Router();

// Health
router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'GP Washim Ecosystem API' }));

// Auth
router.post('/auth/login', authCtrl.login);
router.post('/auth/register', authCtrl.registerStudent);
router.post('/auth/forgot-password', authCtrl.forgotPassword);
router.post('/auth/reset-password', authCtrl.resetPassword);
router.get('/auth/me', authenticate, authCtrl.getMe);
router.put('/auth/profile', authenticate, upload.single('avatar'), authCtrl.updateProfile);
router.put('/auth/change-password', authenticate, authCtrl.changePassword);

// Public endpoints
router.get('/public/stats', analyticsCtrl.getPublicStats);
router.get('/public/departments', deptCtrl.listDepartments);
router.get('/public/departments/:code', deptCtrl.getDepartmentByCode);
router.get('/public/notices', noticeCtrl.listPublicNotices);
router.get('/public/courses', academicCtrl.listCourses);
router.get('/public/calendar', academicCtrl.listCalendar);
router.post('/enquiries', enquiryCtrl.submitEnquiry);

// Departments
router.get('/departments', deptCtrl.listDepartments);
router.get('/departments/:code', deptCtrl.getDepartmentByCode);
router.post('/departments', authenticate, authorize('super_admin'), deptCtrl.createDepartment);
router.put('/departments/:id', authenticate, authorize('super_admin'), deptCtrl.updateDepartment);
router.delete('/departments/:id', authenticate, authorize('super_admin'), deptCtrl.deleteDepartment);

// Students (strict department isolation inside controller)
router.get('/students', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), studentCtrl.listStudents);
router.post('/students', authenticate, authorize('super_admin', 'dept_admin'), studentCtrl.createStudent);
router.put('/students/:id', authenticate, authorize('super_admin', 'dept_admin'), studentCtrl.updateStudent);
router.delete('/students/:id', authenticate, authorize('super_admin', 'dept_admin'), studentCtrl.deleteStudent);

// Faculty
router.get('/faculty', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), facultyCtrl.listFaculty);
router.post('/faculty', authenticate, authorize('super_admin', 'dept_admin'), facultyCtrl.createFaculty);
router.put('/faculty/:id', authenticate, authorize('super_admin', 'dept_admin'), facultyCtrl.updateFaculty);
router.delete('/faculty/:id', authenticate, authorize('super_admin', 'dept_admin'), facultyCtrl.deleteFaculty);

// Academics
router.get('/subjects', authenticate, academicCtrl.listSubjects);
router.post('/subjects', authenticate, authorize('super_admin', 'dept_admin'), academicCtrl.createSubject);
router.put('/subjects/:id', authenticate, authorize('super_admin', 'dept_admin'), academicCtrl.updateSubject);
router.delete('/subjects/:id', authenticate, authorize('super_admin', 'dept_admin'), academicCtrl.deleteSubject);
router.get('/courses', academicCtrl.listCourses);
router.get('/syllabus', academicCtrl.listSyllabus);
router.get('/calendar', academicCtrl.listCalendar);

// Study Materials
router.get('/materials', authenticate, materialCtrl.listMaterials);
router.post('/materials', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), upload.single('file'), materialCtrl.uploadMaterial);
router.delete('/materials/:id', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), materialCtrl.deleteMaterial);

// Assignments & Submissions
router.get('/assignments', authenticate, assignCtrl.listAssignments);
router.post('/assignments', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), upload.single('attachment'), assignCtrl.createAssignment);
router.post('/assignments/:id/submit', authenticate, authorize('student'), upload.single('file'), assignCtrl.submitAssignment);
router.get('/assignments/:id/submissions', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), assignCtrl.listSubmissions);
router.put('/submissions/:submissionId/evaluate', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), assignCtrl.evaluateSubmission);
router.delete('/assignments/:id', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), assignCtrl.deleteAssignment);

// Notices & Notifications
router.get('/notices', authenticate, noticeCtrl.listNotices);
router.post('/notices', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), noticeCtrl.createNotice);
router.delete('/notices/:id', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), noticeCtrl.deleteNotice);
router.get('/notifications', authenticate, notifCtrl.listNotifications);
router.put('/notifications/:id/read', authenticate, notifCtrl.markNotificationRead);

// Examinations
router.get('/timetables', authenticate, examCtrl.listExams);
router.post('/timetables', authenticate, authorize('super_admin', 'dept_admin'), examCtrl.createExam);
router.delete('/timetables/:id', authenticate, authorize('super_admin', 'dept_admin'), examCtrl.deleteExam);

// Enquiries (Admin)
router.get('/enquiries', authenticate, authorize('super_admin', 'dept_admin'), enquiryCtrl.listEnquiries);
router.put('/enquiries/:id', authenticate, authorize('super_admin', 'dept_admin'), enquiryCtrl.updateEnquiry);

// Analytics
router.get('/analytics/dashboard', authenticate, authorize('super_admin', 'dept_admin', 'faculty'), analyticsCtrl.getDashboardAnalytics);

// CollegeMate AI
router.post('/ai/chat', authenticate, aiCtrl.chatWithAI);
router.get('/ai/history', authenticate, aiCtrl.getChatHistory);

// Settings & Activity Logs
router.get('/settings', authenticate, authorize('super_admin'), settingsCtrl.getSettings);
router.put('/settings', authenticate, authorize('super_admin'), settingsCtrl.upsertSetting);
router.get('/activity-logs', authenticate, authorize('super_admin', 'dept_admin'), settingsCtrl.getActivityLogs);

export default router;
