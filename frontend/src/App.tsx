import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Public
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import DepartmentsPage from './pages/public/DepartmentsPage';
import DepartmentDetailPage from './pages/public/DepartmentDetailPage';
import AcademicsPage from './pages/public/AcademicsPage';
import FacilitiesPage from './pages/public/FacilitiesPage';
import ContactPage from './pages/public/ContactPage';

// Auth
import RegisterPage from './pages/auth/RegisterPage';

// Student
import StudentDashboard from './pages/student/StudentDashboard';
import CollegeMateAI from './pages/student/CollegeMateAI';
import MyCourses from './pages/student/MyCourses';
import StudyMaterials from './pages/student/StudyMaterials';
import Assignments from './pages/student/Assignments';
import Notifications from './pages/student/Notifications';
import ExamTimetable from './pages/student/ExamTimetable';
import ProfileSettings from './pages/student/ProfileSettings';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageMaterials from './pages/admin/ManageMaterials';
import ManageNotices from './pages/admin/ManageNotices';
import { SimpleAdminList, formatRowDate } from './pages/admin/SimpleAdminList';

function ProtectedRoute({ children }: { children: JSX.Element; roles: string[] }) {
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/departments" element={<DepartmentsPage />} />
              <Route path="/departments/:code" element={<DepartmentDetailPage />} />
              <Route path="/academics" element={<AcademicsPage />} />
              <Route path="/facilities" element={<FacilitiesPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* Auth */}
            <Route path="/login" element={<Navigate to="/student" replace />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Student Portal */}
            <Route
              path="/student"
              element={
                <ProtectedRoute roles={['student', 'super_admin']}>
                  <DashboardLayout mode="student" />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="ai" element={<CollegeMateAI />} />
              <Route path="courses" element={<MyCourses />} />
              <Route path="materials" element={<StudyMaterials />} />
              <Route path="assignments" element={<Assignments />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="exams" element={<ExamTimetable />} />
              <Route path="profile" element={<ProfileSettings />} />
            </Route>

            {/* Super Admin & Department Admin Panels */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['super_admin', 'dept_admin', 'faculty']}>
                  <DashboardLayout mode="admin" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route
                path="departments"
                element={
                  <SimpleAdminList
                    title="Departments"
                    endpoint="/departments"
                    columns={[
                      { key: 'code', label: 'Code' },
                      { key: 'name', label: 'Department Name' },
                      { key: 'hodName', label: 'HOD' },
                      { key: 'intake', label: 'Intake' },
                      { key: 'studentCount', label: 'Students' },
                    ]}
                  />
                }
              />
              <Route path="students" element={<ManageStudents />} />
              <Route
                path="faculty"
                element={
                  <SimpleAdminList
                    title="Faculty Members"
                    endpoint="/faculty"
                    columns={[
                      { key: 'employeeId', label: 'Employee ID' },
                      { key: 'name', label: 'Name', render: (r) => (r.user as { name?: string })?.name || '—' },
                      { key: 'department', label: 'Dept', render: (r) => (r.department as { code?: string })?.code || '—' },
                      { key: 'designation', label: 'Designation' },
                      { key: 'qualification', label: 'Qualification' },
                    ]}
                  />
                }
              />
              <Route
                path="academics"
                element={
                  <SimpleAdminList
                    title="Subjects"
                    endpoint="/subjects"
                    columns={[
                      { key: 'code', label: 'Code' },
                      { key: 'name', label: 'Subject Name' },
                      { key: 'department', label: 'Dept', render: (r) => (r.department as { code?: string })?.code || '—' },
                      { key: 'semester', label: 'Semester' },
                      { key: 'credits', label: 'Credits' },
                    ]}
                  />
                }
              />
              <Route path="materials" element={<ManageMaterials />} />
              <Route
                path="assignments"
                element={
                  <SimpleAdminList
                    title="Assignments"
                    endpoint="/assignments"
                    columns={[
                      { key: 'title', label: 'Title' },
                      { key: 'department', label: 'Dept', render: (r) => (r.department as { code?: string })?.code || '—' },
                      { key: 'semester', label: 'Semester' },
                      { key: 'dueDate', label: 'Due Date', render: (r) => formatRowDate(r.dueDate) },
                      { key: 'maxMarks', label: 'Max Marks' },
                    ]}
                  />
                }
              />
              <Route path="notices" element={<ManageNotices />} />
              <Route
                path="exams"
                element={
                  <SimpleAdminList
                    title="Exam Timetable"
                    endpoint="/timetables"
                    columns={[
                      { key: 'examName', label: 'Examination' },
                      { key: 'subject', label: 'Subject', render: (r) => (r.subject as { name?: string })?.name || '—' },
                      { key: 'semester', label: 'Semester' },
                      { key: 'examDate', label: 'Date', render: (r) => formatRowDate(r.examDate) },
                      { key: 'venue', label: 'Venue' },
                    ]}
                  />
                }
              />
              <Route
                path="enquiries"
                element={
                  <SimpleAdminList
                    title="Contact Enquiries"
                    endpoint="/enquiries"
                    columns={[
                      { key: 'name', label: 'Name' },
                      { key: 'email', label: 'Email' },
                      { key: 'subject', label: 'Subject' },
                      { key: 'status', label: 'Status' },
                      { key: 'createdAt', label: 'Date', render: (r) => formatRowDate(r.createdAt) },
                    ]}
                  />
                }
              />
              <Route
                path="logs"
                element={
                  <SimpleAdminList
                    title="Activity Logs"
                    endpoint="/activity-logs"
                    columns={[
                      { key: 'action', label: 'Action' },
                      { key: 'resource', label: 'Resource' },
                      { key: 'userName', label: 'User' },
                      { key: 'userRole', label: 'Role' },
                      { key: 'details', label: 'Details' },
                      { key: 'createdAt', label: 'Time', render: (r) => formatRowDate(r.createdAt) },
                    ]}
                  />
                }
              />
              <Route
                path="settings"
                element={
                  <SimpleAdminList
                    title="System Settings"
                    endpoint="/settings"
                    columns={[
                      { key: 'key', label: 'Setting Key' },
                      { key: 'description', label: 'Description' },
                    ]}
                  />
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
