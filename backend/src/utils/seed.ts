import bcrypt from 'bcryptjs';
import { prisma } from '../config/db';

const DEPARTMENTS = [
  {
    code: 'IT',
    name: 'Information Technology',
    shortDescription: 'Software development, databases, computer networks, cloud computing, and AI fundamentals.',
    description: 'The Department of Information Technology prepares students for careers in software engineering, web development, database administration, and emerging AI technologies.',
    vision: 'To develop technically competent and ethically responsible IT professionals.',
    mission: ['Provide industry-aligned technical education', 'Foster problem-solving and innovation', 'Build strong hands-on programming and networking skills'],
    hodName: 'Prof. S. D. Deshmukh',
    intake: 60,
    laboratories: [
      { name: 'Programming & Software Lab', description: '60 modern workstations with Java, Python, C++ & VS Code.' },
      { name: 'Database & Web Technologies Lab', description: 'MySQL, React & Node.js development environment.' },
      { name: 'Networking & Security Lab', description: 'Managed switches, routers, and cybersecurity tools.' },
    ],
    achievements: ['State-level MSBTE Project Competition Winners 2025', '90%+ diploma-to-degree progression & placement record'],
  },
  {
    code: 'ME',
    name: 'Mechanical Engineering',
    shortDescription: 'Thermodynamics, manufacturing processes, CAD/CAM, fluid mechanics, and machine design.',
    description: 'The Department of Mechanical Engineering equips students with strong foundations in design, thermal engineering, and modern manufacturing.',
    vision: 'To nurture skilled mechanical engineers capable of driving sustainable industrial growth.',
    mission: ['Deliver practical workshop and CAD/CAM training', 'Promote safety, precision, and innovation'],
    hodName: 'Prof. R. K. Kulkarni',
    intake: 60,
    laboratories: [
      { name: 'CAD/CAM Center', description: 'AutoCAD, SolidWorks & CNC simulation software.' },
      { name: 'Thermal Engineering Lab', description: 'IC engines, refrigeration test rigs & boilers.' },
    ],
    achievements: ['Best Robotics Prototype Award at Regional Tech Fest'],
  },
  {
    code: 'AE',
    name: 'Automobile Engineering',
    shortDescription: 'Automotive engines, EV systems, vehicle dynamics, chassis design, and diagnostics.',
    description: 'The Department of Automobile Engineering trains technicians and engineers in modern automotive systems, diagnostics, and electric vehicle technology.',
    vision: 'To create industry-ready automobile professionals for the evolving mobility sector.',
    mission: ['Provide hands-on vehicle servicing and EV training', 'Encourage eco-friendly automotive innovation'],
    hodName: 'Prof. A. M. Patil',
    intake: 60,
    laboratories: [
      { name: 'Automobile Engine & Transmission Lab', description: 'Cut-section engines, gearboxes & diagnostic scanners.' },
      { name: 'Electric Vehicle Fundamentals Lab', description: 'EV powertrain trainers and battery management kits.' },
    ],
    achievements: ['Built a student-designed solar-assisted electric kart'],
  },
  {
    code: 'CE',
    name: 'Civil Engineering',
    shortDescription: 'Structural engineering, surveying, concrete technology, hydraulics, and construction management.',
    description: 'The Department of Civil Engineering builds expertise in sustainable infrastructure, modern surveying, and structural design.',
    vision: 'To produce competent civil engineers committed to sustainable infrastructure.',
    mission: ['Offer strong field surveying and material testing exposure', 'Instill ethics and quality in construction'],
    hodName: 'Prof. V. P. Joshi',
    intake: 60,
    laboratories: [
      { name: 'Concrete Technology & Material Testing Lab', description: 'UTM, compression testing & sieve analysis.' },
      { name: 'Surveying Lab', description: 'Total stations, GPS units, theodolites & auto-levels.' },
    ],
    achievements: ['Completed rural road & watershed survey community projects'],
  },
  {
    code: 'EE',
    name: 'Electrical Engineering',
    shortDescription: 'Electrical machines, power systems, industrial automation, PLC/SCADA, and renewable energy.',
    description: 'The Department of Electrical Engineering delivers comprehensive training in electrical power systems, drives, and smart grid fundamentals.',
    vision: 'To empower students with strong electrical engineering skills for energy and automation sectors.',
    mission: ['Focus on practical machine testing and power safety', 'Integrate renewable energy and PLC training'],
    hodName: 'Prof. N. G. Pawar',
    intake: 60,
    laboratories: [
      { name: 'Electrical Machines Lab', description: 'DC/AC motors, transformers & motor-generator sets.' },
      { name: 'Power Electronics & PLC Lab', description: 'Industrial PLC kits, VFDs & solar inverters.' },
    ],
    achievements: ['Campus rooftop solar audit conducted by final-year batch'],
  },
  {
    code: 'EJ',
    name: 'Electronics & Telecommunication',
    shortDescription: 'Embedded systems, VLSI, communication engineering, IoT, and digital signal processing.',
    description: 'The Department of Electronics & Telecommunication develops versatile diploma engineers for embedded systems, telecom, and IoT industries.',
    vision: 'To cultivate innovation in electronics, embedded systems, and modern communication.',
    mission: ['Provide hands-on PCB design, microcontroller & IoT labs', 'Encourage interdisciplinary electronics projects'],
    hodName: 'Prof. M. S. Shinde',
    intake: 60,
    laboratories: [
      { name: 'Embedded Systems & IoT Lab', description: 'Arduino, ESP32, Raspberry Pi & ARM boards.' },
      { name: 'Communication Engineering Lab', description: 'Analog/digital modulation kits & oscilloscopes.' },
    ],
    achievements: ['National IoT Hackathon Finalists 2025'],
  },
];

async function seed() {
  console.log('[Seed] Seeding Government Polytechnic Washim MySQL database via Prisma...');

  const deptMap = new Map<string, string>();
  for (const d of DEPARTMENTS) {
    const doc = await prisma.department.upsert({
      where: { code: d.code },
      create: d,
      update: d,
    });
    deptMap.set(d.code, doc.id);

    await prisma.course.upsert({
      where: { code: `DIP-${d.code}` },
      create: {
        code: `DIP-${d.code}`,
        title: `Diploma in ${d.name}`,
        departmentId: doc.id,
        durationYears: 3,
        totalSemesters: 6,
        scheme: 'MSBTE K-Scheme',
        description: d.shortDescription,
      },
      update: { title: `Diploma in ${d.name}`, description: d.shortDescription },
    });
  }

  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@gpwashim.ac.in';
  const superAdminPass = process.env.SUPER_ADMIN_PASSWORD || 'Admin@123';
  const superAdmin = await prisma.user.upsert({
    where: { email: superAdminEmail },
    create: {
      name: 'Principal / Super Admin',
      email: superAdminEmail,
      password: await bcrypt.hash(superAdminPass, 10),
      role: 'super_admin',
      isActive: true,
      isApproved: true,
    },
    update: { name: 'Principal / Super Admin', isActive: true, isApproved: true },
  });

  for (const d of DEPARTMENTS) {
    const deptId = deptMap.get(d.code)!;
    const email = `${d.code.toLowerCase()}admin@gpwashim.ac.in`;
    const user = await prisma.user.upsert({
      where: { email },
      create: {
        name: `${d.code} Department Admin`,
        email,
        password: await bcrypt.hash('DeptAdmin@123', 10),
        role: 'dept_admin',
        departmentId: deptId,
        isActive: true,
        isApproved: true,
      },
      update: { departmentId: deptId, isActive: true, isApproved: true },
    });

    await prisma.faculty.upsert({
      where: { employeeId: `GPW-${d.code}-HOD` },
      create: {
        userId: user.id,
        employeeId: `GPW-${d.code}-HOD`,
        departmentId: deptId,
        designation: 'Head of Department',
        qualification: 'M.E. / Ph.D.',
        experienceYears: 12,
      },
      update: { departmentId: deptId },
    });
  }

  const itDeptId = deptMap.get('IT')!;
  const studentUser = await prisma.user.upsert({
    where: { email: 'rohit@gpwashim.ac.in' },
    create: {
      name: 'Rohit Patil',
      email: 'rohit@gpwashim.ac.in',
      password: await bcrypt.hash('Student@123', 10),
      role: 'student',
      departmentId: itDeptId,
      phone: '9876543210',
      isActive: true,
      isApproved: true,
    },
    update: { departmentId: itDeptId, isActive: true, isApproved: true },
  });

  await prisma.student.upsert({
    where: { enrollmentNo: 'GPW-IT-001' },
    create: {
      userId: studentUser.id,
      enrollmentNo: 'GPW-IT-001',
      rollNo: '01',
      departmentId: itDeptId,
      semester: 5,
      academicYear: '2026-27',
      admissionYear: 2024,
      status: 'active',
    },
    update: { semester: 5, status: 'active' },
  });

  const itSubjects = [
    { code: '315301', name: 'Data Structures & Algorithms', credits: 4, description: 'Linear and non-linear data structures, sorting, searching, and complexity analysis.' },
    { code: '315302', name: 'Database Management Systems', credits: 4, description: 'Relational models, SQL, normalization, transactions, and indexing.' },
    { code: '315303', name: 'Computer Networks', credits: 4, description: 'OSI/TCP-IP models, routing, switching, and network security essentials.' },
    { code: '315304', name: 'Web Development', credits: 3, description: 'HTML5, CSS3, JavaScript, React, REST APIs, and full-stack deployment.' },
    { code: '315305', name: 'Software Engineering', credits: 3, description: 'SDLC models, Agile, requirements engineering, testing, and project management.' },
    { code: '315306', name: 'Operating Systems', credits: 4, description: 'Process scheduling, memory management, deadlocks, and file systems.' },
  ];

  const subjectDocs = [];
  for (const s of itSubjects) {
    const sub = await prisma.subject.upsert({
      where: { code: s.code },
      create: { ...s, departmentId: itDeptId, semester: 5, createdById: superAdmin.id },
      update: { name: s.name, description: s.description },
    });
    subjectDocs.push(sub);
  }

  await prisma.notice.deleteMany({
    where: { title: { in: ['Summer Exam Form Last Date Extended', 'Workshop on Latest Technologies & AI', 'College Annual Day Celebration 2026'] } },
  });
  await prisma.notice.createMany({
    data: [
      {
        title: 'Summer Exam Form Last Date Extended',
        content: 'All diploma students are informed that the last date for submitting examination forms without late fee has been extended by one week.',
        category: 'exam',
        isPublic: true,
        isPinned: true,
        publishedById: superAdmin.id,
      },
      {
        title: 'Workshop on Latest Technologies & AI',
        content: 'The Information Technology department is organizing a hands-on workshop on Full-Stack Development and Generative AI for Sem 5 students.',
        category: 'event',
        departmentId: itDeptId,
        isPublic: true,
        publishedById: superAdmin.id,
      },
      {
        title: 'College Annual Day Celebration 2026',
        content: 'Join us for the annual cultural and technical celebration at the GP Washim main auditorium.',
        category: 'general',
        isPublic: true,
        publishedById: superAdmin.id,
      },
    ],
  });

  await prisma.studyMaterial.deleteMany({
    where: { title: { in: ['DBMS Complete Lecture Notes - Sem 5', 'Data Structures Practical Manual', 'Computer Networks Previous Question Paper'] } },
  });
  await prisma.studyMaterial.createMany({
    data: [
      {
        title: 'DBMS Complete Lecture Notes - Sem 5',
        description: 'Unit-wise notes covering ER modeling, SQL, normalization, and transactions.',
        category: 'lecture_notes',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[1].id,
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileName: 'DBMS-Notes-Sem5.pdf',
        fileSize: 2540000,
        uploadedById: superAdmin.id,
      },
      {
        title: 'Data Structures Practical Manual',
        description: 'Lab experiments for stacks, queues, linked lists, trees, and graphs.',
        category: 'practical_manual',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[0].id,
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileName: 'DSA-Practical-Manual.pdf',
        fileSize: 1850000,
        uploadedById: superAdmin.id,
      },
      {
        title: 'Computer Networks Previous Question Paper',
        description: 'Model question paper and answer hints for semester examination.',
        category: 'question_paper',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[2].id,
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileName: 'CN-Question-Paper.pdf',
        fileSize: 980000,
        uploadedById: superAdmin.id,
      },
    ],
  });

  await prisma.assignment.deleteMany({
    where: { title: { in: ['DBMS Mini Project - ER Diagram & SQL', 'Computer Networks Protocol Report'] } },
  });
  await prisma.assignment.createMany({
    data: [
      {
        title: 'DBMS Mini Project - ER Diagram & SQL',
        description: 'Design a normalized MySQL database schema for a library or college system and attach SQL scripts.',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[1].id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxMarks: 25,
        allowLateSubmission: false,
        createdById: superAdmin.id,
      },
      {
        title: 'Computer Networks Protocol Report',
        description: 'Prepare a 5-page analytical report comparing TCP and UDP with real-world examples.',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[2].id,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        maxMarks: 20,
        allowLateSubmission: true,
        createdById: superAdmin.id,
      },
    ],
  });

  await prisma.examTimetable.deleteMany({ where: { examName: 'Winter 2026-27 Diploma Examination' } });
  await prisma.examTimetable.createMany({
    data: [
      {
        examName: 'Winter 2026-27 Diploma Examination',
        term: 'Winter 2026-27',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[1].id,
        examDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        startTime: '10:00 AM',
        endTime: '01:00 PM',
        venue: 'Block A - Hall 101',
        createdById: superAdmin.id,
      },
      {
        examName: 'Winter 2026-27 Diploma Examination',
        term: 'Winter 2026-27',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[2].id,
        examDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
        startTime: '10:00 AM',
        endTime: '01:00 PM',
        venue: 'Block A - Hall 101',
        createdById: superAdmin.id,
      },
      {
        examName: 'Winter 2026-27 Diploma Examination',
        term: 'Winter 2026-27',
        departmentId: itDeptId,
        semester: 5,
        subjectId: subjectDocs[4].id,
        examDate: new Date(Date.now() + 26 * 24 * 60 * 60 * 1000),
        startTime: '10:00 AM',
        endTime: '01:00 PM',
        venue: 'Block A - Hall 102',
        createdById: superAdmin.id,
      },
    ],
  });

  await prisma.academicCalendar.deleteMany({ where: { academicYear: '2026-27' } });
  await prisma.academicCalendar.createMany({
    data: [
      { title: 'Odd Semester Commencement', eventType: 'term_start', startDate: new Date('2026-07-15'), academicYear: '2026-27' },
      { title: 'Mid-Semester Unit Test I', eventType: 'exam', startDate: new Date('2026-09-10'), academicYear: '2026-27' },
      { title: 'Practical & Oral Examinations', eventType: 'exam', startDate: new Date('2026-11-18'), academicYear: '2026-27' },
      { title: 'Winter Theory Examinations', eventType: 'exam', startDate: new Date('2026-12-01'), academicYear: '2026-27' },
    ],
  });

  console.log('[Seed] Done! Sample credentials:');
  console.log(`  Super Admin : ${superAdminEmail} / ${superAdminPass}`);
  console.log('  Dept Admin  : itadmin@gpwashim.ac.in (me, ae, ce, ee, ej) / DeptAdmin@123');
  console.log('  Student     : rohit@gpwashim.ac.in (or GPW-IT-001) / Student@123');
}

seed()
  .catch((err) => {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
