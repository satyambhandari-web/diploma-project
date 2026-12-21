export const mockDepartments = [
  {
    _id: 'dept-it',
    id: 'dept-it',
    code: 'IT',
    name: 'Information Technology',
    shortDescription: 'Software development, databases, computer networks, cloud computing, and AI fundamentals.',
    description: 'The Department of Information Technology prepares students for careers in software engineering, web development, database administration, and emerging AI technologies.',
    vision: 'To develop technically competent and ethically responsible IT professionals.',
    mission: ['Provide industry-aligned technical education', 'Foster problem-solving and innovation', 'Build strong hands-on programming and networking skills'],
    hodName: 'Prof. S. D. Deshmukh',
    intake: 60,
    studentCount: 182,
    facultyCount: 9,
    subjectCount: 24,
    materialCount: 38,
    isActive: true,
    laboratories: [
      { name: 'Programming & Software Lab', description: '60 modern workstations with Java, Python, C++ & VS Code.' },
      { name: 'Database & Web Technologies Lab', description: 'MySQL, React & Node.js development environment.' },
      { name: 'Networking & Security Lab', description: 'Managed switches, routers, and cybersecurity tools.' },
    ],
    achievements: ['State-level MSBTE Project Competition Winners 2025', '92% placement & higher-studies record'],
  },
  {
    _id: 'dept-me',
    id: 'dept-me',
    code: 'ME',
    name: 'Mechanical Engineering',
    shortDescription: 'Thermodynamics, manufacturing processes, CAD/CAM, fluid mechanics, and machine design.',
    description: 'The Department of Mechanical Engineering equips students with strong foundations in design, thermal engineering, and modern manufacturing.',
    vision: 'To nurture skilled mechanical engineers capable of driving sustainable industrial growth.',
    mission: ['Deliver practical workshop and CAD/CAM training', 'Promote safety, precision, and innovation'],
    hodName: 'Prof. R. K. Kulkarni',
    intake: 60,
    studentCount: 174,
    facultyCount: 10,
    subjectCount: 24,
    materialCount: 31,
    isActive: true,
    laboratories: [
      { name: 'CAD/CAM Center', description: 'AutoCAD, SolidWorks & CNC simulation software.' },
      { name: 'Thermal Engineering Lab', description: 'IC engines, refrigeration test rigs & boilers.' },
    ],
    achievements: ['Best Robotics Prototype Award at Regional Tech Fest'],
  },
  {
    _id: 'dept-ae',
    id: 'dept-ae',
    code: 'AE',
    name: 'Automobile Engineering',
    shortDescription: 'Automotive engines, EV systems, vehicle dynamics, chassis design, and diagnostics.',
    description: 'The Department of Automobile Engineering trains technicians and engineers in modern automotive systems, diagnostics, and electric vehicle technology.',
    vision: 'To create industry-ready automobile professionals for the evolving mobility sector.',
    mission: ['Provide hands-on vehicle servicing and EV training', 'Encourage eco-friendly automotive innovation'],
    hodName: 'Prof. A. M. Patil',
    intake: 60,
    studentCount: 148,
    facultyCount: 7,
    subjectCount: 22,
    materialCount: 22,
    isActive: true,
    laboratories: [
      { name: 'Automobile Engine & Transmission Lab', description: 'Cut-section engines, gearboxes & diagnostic scanners.' },
      { name: 'Electric Vehicle Fundamentals Lab', description: 'EV powertrain trainers and battery management kits.' },
    ],
    achievements: ['Built a student-designed solar-assisted electric kart'],
  },
  {
    _id: 'dept-ce',
    id: 'dept-ce',
    code: 'CE',
    name: 'Civil Engineering',
    shortDescription: 'Structural engineering, surveying, concrete technology, hydraulics, and construction management.',
    description: 'The Department of Civil Engineering builds expertise in sustainable infrastructure, modern surveying, and structural design.',
    vision: 'To produce competent civil engineers committed to sustainable infrastructure.',
    mission: ['Offer strong field surveying and material testing exposure', 'Instill ethics and quality in construction'],
    hodName: 'Prof. V. P. Joshi',
    intake: 60,
    studentCount: 165,
    facultyCount: 8,
    subjectCount: 24,
    materialCount: 27,
    isActive: true,
    laboratories: [
      { name: 'Concrete Technology Lab', description: 'UTM, compression testing & sieve analysis.' },
      { name: 'Surveying Lab', description: 'Total stations, GPS units, theodolites & auto-levels.' },
    ],
    achievements: ['Completed rural road & watershed survey community projects'],
  },
  {
    _id: 'dept-ee',
    id: 'dept-ee',
    code: 'EE',
    name: 'Electrical Engineering',
    shortDescription: 'Electrical machines, power systems, industrial automation, PLC/SCADA, and renewable energy.',
    description: 'The Department of Electrical Engineering delivers comprehensive training in electrical power systems, drives, and smart grid fundamentals.',
    vision: 'To empower students with strong electrical engineering skills for energy and automation sectors.',
    mission: ['Focus on practical machine testing and power safety', 'Integrate renewable energy and PLC training'],
    hodName: 'Prof. N. G. Pawar',
    intake: 60,
    studentCount: 158,
    facultyCount: 8,
    subjectCount: 23,
    materialCount: 25,
    isActive: true,
    laboratories: [
      { name: 'Electrical Machines Lab', description: 'DC/AC motors, transformers & motor-generator sets.' },
      { name: 'Power Electronics & PLC Lab', description: 'Industrial PLC kits, VFDs & solar inverters.' },
    ],
    achievements: ['Campus rooftop solar audit conducted by final-year batch'],
  },
  {
    _id: 'dept-ej',
    id: 'dept-ej',
    code: 'EJ',
    name: 'Electronics & Telecommunication',
    shortDescription: 'Embedded systems, VLSI, communication engineering, IoT, and digital signal processing.',
    description: 'The Department of Electronics & Telecommunication develops versatile diploma engineers for embedded systems, telecom, and IoT industries.',
    vision: 'To cultivate innovation in electronics, embedded systems, and modern communication.',
    mission: ['Provide hands-on PCB design, microcontroller & IoT labs', 'Encourage interdisciplinary electronics projects'],
    hodName: 'Prof. M. S. Shinde',
    intake: 60,
    studentCount: 162,
    facultyCount: 8,
    subjectCount: 23,
    materialCount: 29,
    isActive: true,
    laboratories: [
      { name: 'Embedded Systems & IoT Lab', description: 'Arduino, ESP32, Raspberry Pi & ARM boards.' },
      { name: 'Communication Engineering Lab', description: 'Analog/digital modulation kits & oscilloscopes.' },
    ],
    achievements: ['National IoT Hackathon Finalists 2025'],
  },
];

export const mockSubjects = [
  { _id: 'sub-1', code: '315301', name: 'Data Structures & Algorithms', department: mockDepartments[0], semester: 5, credits: 4, description: 'Linear and non-linear data structures, sorting, searching, and complexity analysis.' },
  { _id: 'sub-2', code: '315302', name: 'Database Management Systems', department: mockDepartments[0], semester: 5, credits: 4, description: 'Relational models, MySQL, normalization, transactions, and indexing.' },
  { _id: 'sub-3', code: '315303', name: 'Computer Networks', department: mockDepartments[0], semester: 5, credits: 4, description: 'OSI/TCP-IP models, routing, switching, and network security essentials.' },
  { _id: 'sub-4', code: '315304', name: 'Web Development', department: mockDepartments[0], semester: 5, credits: 3, description: 'HTML5, CSS3, JavaScript, React, REST APIs, and full-stack deployment.' },
  { _id: 'sub-5', code: '315305', name: 'Software Engineering', department: mockDepartments[0], semester: 5, credits: 3, description: 'SDLC models, Agile, requirements engineering, testing, and project management.' },
  { _id: 'sub-6', code: '315306', name: 'Operating Systems', department: mockDepartments[0], semester: 5, credits: 4, description: 'Process scheduling, memory management, deadlocks, and file systems.' },
];

export const mockMaterials = [
  { _id: 'mat-1', title: 'DBMS Notes - 5th Sem', description: 'Complete unit-wise notes covering ER model, SQL & normalization.', category: 'lecture_notes', department: mockDepartments[0], semester: 5, fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileName: 'DBMS-Notes-5th-Sem.pdf', fileSize: 2621440, createdAt: new Date().toISOString() },
  { _id: 'mat-2', title: 'Mechanical Engineering Notes', description: 'Thermodynamics & fluid mechanics solved examples.', category: 'lecture_notes', department: mockDepartments[1], semester: 5, fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileName: 'ME-Notes.pdf', fileSize: 3250585, createdAt: new Date().toISOString() },
  { _id: 'mat-3', title: 'Civil Engineering Notes', description: 'Concrete technology & structural design handbook.', category: 'practical_manual', department: mockDepartments[3], semester: 5, fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileName: 'CE-Notes.pdf', fileSize: 2936012, createdAt: new Date().toISOString() },
  { _id: 'mat-4', title: 'Electrical Machines Notes', description: 'DC/AC machines, transformers & efficiency derivations.', category: 'lecture_notes', department: mockDepartments[4], semester: 5, fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileName: 'EE-Machines.pdf', fileSize: 3460300, createdAt: new Date().toISOString() },
  { _id: 'mat-5', title: 'Computer Networks Question Paper', description: 'Previous year MSBTE K-Scheme model question paper.', category: 'question_paper', department: mockDepartments[0], semester: 5, fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileName: 'CN-Paper.pdf', fileSize: 1120000, createdAt: new Date().toISOString() },
];

export const mockAssignments = [
  { _id: 'asg-1', title: 'DBMS Mini Project', description: 'Design a normalized MySQL schema for a college ERP system with ER diagram.', department: mockDepartments[0], semester: 5, subject: mockSubjects[1], dueDate: new Date(Date.now() + 7 * 86400000).toISOString(), maxMarks: 25, allowLateSubmission: false, submission: null },
  { _id: 'asg-2', title: 'Workshop Report', description: 'Prepare a report on recent full-stack & AI workshop sessions.', department: mockDepartments[0], semester: 5, subject: mockSubjects[3], dueDate: new Date(Date.now() + 12 * 86400000).toISOString(), maxMarks: 20, allowLateSubmission: true, submission: null },
  { _id: 'asg-3', title: 'TCP vs UDP Analytical Notes', description: 'Compare transport-layer protocols with real-world packet examples.', department: mockDepartments[0], semester: 5, subject: mockSubjects[2], dueDate: new Date(Date.now() - 2 * 86400000).toISOString(), maxMarks: 20, allowLateSubmission: false, submission: { _id: 'subm-1', fileUrl: '#', fileName: 'TCP-UDP-Rohit.pdf', status: 'evaluated', marks: 19, feedback: 'Well structured and accurate.', submittedAt: new Date(Date.now() - 3 * 86400000).toISOString() } },
];

export const mockNotices = [
  { _id: 'not-1', title: 'Summer Exam Form Last Date Extended', content: 'All diploma students are informed that the last date for submitting exam forms without late fee has been extended by one week.', category: 'exam', isPublic: true, isPinned: true, createdAt: new Date().toISOString() },
  { _id: 'not-2', title: 'Workshop on Latest Technologies', content: 'The IT department is hosting a hands-on workshop on Full-Stack Web Development & AI for Semester 5 students.', category: 'event', isPublic: true, isPinned: false, createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
  { _id: 'not-3', title: 'College Annual Day Celebration', content: 'Join us for the annual cultural & technical celebration at the GP Washim main auditorium.', category: 'general', isPublic: true, isPinned: false, createdAt: new Date(Date.now() - 6 * 86400000).toISOString() },
  { _id: 'not-4', title: 'Practical Journal Submission Notice', content: 'Submit all completed lab journals to your respective subject faculty before the oral exam schedule.', category: 'academic', isPublic: true, isPinned: false, createdAt: new Date(Date.now() - 9 * 86400000).toISOString() },
];

export const mockNotifications = mockNotices.map((n, i) => ({
  _id: `notif-${i + 1}`,
  title: n.title,
  message: n.content,
  type: n.category,
  isRead: i > 1,
  createdAt: n.createdAt,
}));

export const mockExams = [
  { _id: 'ex-1', examName: 'Winter 2026-27 Diploma Examination', term: 'Winter 2026-27', department: mockDepartments[0], semester: 5, subject: mockSubjects[1], examDate: new Date(Date.now() + 18 * 86400000).toISOString(), startTime: '10:00 AM', endTime: '01:00 PM', venue: 'Block A - Hall 101' },
  { _id: 'ex-2', examName: 'Winter 2026-27 Diploma Examination', term: 'Winter 2026-27', department: mockDepartments[0], semester: 5, subject: mockSubjects[2], examDate: new Date(Date.now() + 20 * 86400000).toISOString(), startTime: '10:00 AM', endTime: '01:00 PM', venue: 'Block A - Hall 101' },
  { _id: 'ex-3', examName: 'Winter 2026-27 Diploma Examination', term: 'Winter 2026-27', department: mockDepartments[0], semester: 5, subject: mockSubjects[4], examDate: new Date(Date.now() + 23 * 86400000).toISOString(), startTime: '10:00 AM', endTime: '01:00 PM', venue: 'Block A - Hall 102' },
];

export const mockStudents = [
  { _id: 'stu-1', enrollmentNo: 'GPW-IT-001', semester: 5, status: 'active', department: mockDepartments[0], user: { name: 'Rohit Patil', email: 'rohit@gpwashim.ac.in' } },
  { _id: 'stu-2', enrollmentNo: 'GPW-IT-002', semester: 5, status: 'active', department: mockDepartments[0], user: { name: 'Sneha Deshmukh', email: 'sneha@gpwashim.ac.in' } },
  { _id: 'stu-3', enrollmentNo: 'GPW-ME-014', semester: 3, status: 'pending', department: mockDepartments[1], user: { name: 'Omkar Kulkarni', email: 'omkar@gpwashim.ac.in' } },
  { _id: 'stu-4', enrollmentNo: 'GPW-CE-021', semester: 5, status: 'active', department: mockDepartments[3], user: { name: 'Priya Joshi', email: 'priya@gpwashim.ac.in' } },
  { _id: 'stu-5', enrollmentNo: 'GPW-EE-009', semester: 1, status: 'active', department: mockDepartments[4], user: { name: 'Aditya Pawar', email: 'aditya@gpwashim.ac.in' } },
];

export const mockFaculty = [
  { _id: 'fac-1', employeeId: 'GPW-IT-HOD', designation: 'Head of Department', qualification: 'M.E. (IT)', department: mockDepartments[0], user: { name: 'Prof. S. D. Deshmukh', email: 'itadmin@gpwashim.ac.in' } },
  { _id: 'fac-2', employeeId: 'GPW-ME-HOD', designation: 'Head of Department', qualification: 'M.E. (Mech)', department: mockDepartments[1], user: { name: 'Prof. R. K. Kulkarni', email: 'meadmin@gpwashim.ac.in' } },
  { _id: 'fac-3', employeeId: 'GPW-CE-HOD', designation: 'Head of Department', qualification: 'M.Tech (Civil)', department: mockDepartments[3], user: { name: 'Prof. V. P. Joshi', email: 'ceadmin@gpwashim.ac.in' } },
  { _id: 'fac-4', employeeId: 'GPW-EE-HOD', designation: 'Head of Department', qualification: 'M.E. (Electrical)', department: mockDepartments[4], user: { name: 'Prof. N. G. Pawar', email: 'eeadmin@gpwashim.ac.in' } },
];

export const mockCourses = mockDepartments.map((d) => ({
  _id: `course-${d.code}`,
  code: `DIP-${d.code}`,
  title: `Diploma in ${d.name}`,
  scheme: 'MSBTE K-Scheme',
  totalSemesters: 6,
  description: d.shortDescription,
}));

export const mockCalendar = [
  { _id: 'cal-1', title: 'Odd Semester Commencement', eventType: 'term_start', startDate: '2026-07-15' },
  { _id: 'cal-2', title: 'Mid-Semester Unit Test I', eventType: 'exam', startDate: '2026-09-10' },
  { _id: 'cal-3', title: 'Practical & Oral Examinations', eventType: 'exam', startDate: '2026-11-18' },
  { _id: 'cal-4', title: 'Winter Theory Examinations', eventType: 'exam', startDate: '2026-12-01' },
];

export const mockEnquiries = [
  { _id: 'enq-1', name: 'Rahul Verma', email: 'rahul@example.com', subject: 'Admission Intake Query', status: 'new', createdAt: new Date().toISOString() },
  { _id: 'enq-2', name: 'Meera Nair', email: 'meera@example.com', subject: 'Hostel Facility Info', status: 'resolved', createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
];

export const mockActivityLogs = [
  { _id: 'log-1', action: 'UPLOAD', resource: 'StudyMaterial', userName: 'IT Dept Admin', userRole: 'dept_admin', details: 'Uploaded DBMS Notes - 5th Sem', createdAt: new Date().toISOString() },
  { _id: 'log-2', action: 'CREATE', resource: 'Notice', userName: 'Super Admin', userRole: 'super_admin', details: 'Published Summer Exam Form Last Date Extended', createdAt: new Date(Date.now() - 86400000).toISOString() },
];

export const mockSettings = [
  { _id: 'set-1', key: 'COLLEGE_NAME', description: 'Government Polytechnic Washim' },
  { _id: 'set-2', key: 'ACADEMIC_YEAR', description: '2026-27 (MSBTE K-Scheme)' },
];

export const mockAnalytics = {
  counts: {
    totalStudents: 989,
    totalFaculty: 50,
    totalDepartments: 6,
    totalSubjects: 140,
    totalAssignments: 45,
    totalMaterials: 172,
    totalNotices: 28,
    upcomingExams: 3,
  },
  deptDistribution: mockDepartments.map((d) => ({ code: d.code, name: d.name, students: d.studentCount, faculty: d.facultyCount })),
  semesterDistribution: [
    { semester: 'Sem 1', students: 185 },
    { semester: 'Sem 2', students: 170 },
    { semester: 'Sem 3', students: 165 },
    { semester: 'Sem 4', students: 158 },
    { semester: 'Sem 5', students: 162 },
    { semester: 'Sem 6', students: 149 },
  ],
  recentLogs: mockActivityLogs,
};

export function getMockFallback(url: string): unknown {
  const path = url.split('?')[0];
  if (path.includes('/public/stats')) return { data: { departments: 6, students: 989, faculty: 50, materials: 172, notices: 28 } };
  if (path.match(/\/departments\/[A-Za-z]+$/)) {
    const code = path.split('/').pop()?.toUpperCase();
    const d = mockDepartments.find((x) => x.code === code) || mockDepartments[0];
    return { data: { ...d, faculty: mockFaculty, subjects: mockSubjects, materials: mockMaterials } };
  }
  if (path.includes('/departments')) return { data: mockDepartments };
  if (path.includes('/courses')) return { data: mockCourses };
  if (path.includes('/calendar')) return { data: mockCalendar };
  if (path.includes('/subjects')) return { data: mockSubjects };
  if (path.includes('/materials')) return { data: mockMaterials };
  if (path.includes('/assignments')) return { data: mockAssignments };
  if (path.includes('/notices')) return { data: mockNotices };
  if (path.includes('/notifications')) return { data: mockNotifications };
  if (path.includes('/timetables')) return { data: mockExams };
  if (path.includes('/students')) return { data: mockStudents };
  if (path.includes('/faculty')) return { data: mockFaculty };
  if (path.includes('/enquiries')) return { data: mockEnquiries };
  if (path.includes('/activity-logs')) return { data: mockActivityLogs };
  if (path.includes('/settings')) return { data: mockSettings };
  if (path.includes('/analytics/dashboard')) return { data: mockAnalytics };
  return null;
}

export function getMockAIReply(question: string) {
  const q = question.toLowerCase();
  if (q.includes('branch') || q.includes('department')) {
    return {
      sessionId: 'demo-session',
      reply:
        'Our college (Government Polytechnic Washim) has 6 engineering branches:\n1. Information Technology (IT)\n2. Mechanical Engineering (ME)\n3. Automobile Engineering (AE)\n4. Civil Engineering (CE)\n5. Electrical Engineering (EE)\n6. Electronics & Telecommunication (EJ)',
      sources: ['Departments Directory'],
    };
  }
  if (q.includes('exam') || q.includes('timetable')) {
    return {
      sessionId: 'demo-session',
      reply:
        'Upcoming Winter 2026-27 Examinations (IT Sem 5):\n1. DBMS (315302) — 10:00 AM to 01:00 PM at Block A - Hall 101\n2. Computer Networks (315303) — 10:00 AM to 01:00 PM at Block A - Hall 101\n3. Software Engineering (315305) — 10:00 AM to 01:00 PM at Block A - Hall 102',
      sources: ['Exam Timetable'],
    };
  }
  if (q.includes('notice')) {
    return {
      sessionId: 'demo-session',
      reply:
        'Latest Official Notices:\n1. Summer Exam Form Last Date Extended\n2. Workshop on Latest Technologies\n3. College Annual Day Celebration',
      sources: ['Official Notices'],
    };
  }
  return {
    sessionId: 'demo-session',
    reply:
      "Hello! I'm CollegeMate AI for Government Polytechnic Washim. I can help you with:\n• 6 Engineering Branches (IT, ME, AE, CE, EE, EJ)\n• Subjects & Study Materials\n• Assignments & Deadlines\n• Exam Timetables & Official Notices\n\nTry asking: \"What are the branches in our college?\" or \"Show my upcoming exams\".",
    sources: ['GP Washim Demo Data'],
  };
}
