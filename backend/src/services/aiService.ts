import { env } from '../config/env';
import { prisma } from '../config/db';

export interface AIResponse {
  reply: string;
  sources: string[];
  mode: 'gemini_rag' | 'verified_local_rag';
}

export async function askCollegeMate(
  question: string,
  userDepartmentId?: string,
  userSemester?: number
): Promise<AIResponse> {
  const q = question.toLowerCase();
  const sources: string[] = [];
  const contextParts: string[] = [];

  const departments = await prisma.department.findMany({
    where: { isActive: true },
    select: { code: true, name: true, intake: true, hodName: true, shortDescription: true },
    orderBy: { code: 'asc' },
  });
  if (departments.length > 0) {
    sources.push('Departments Directory');
    contextParts.push(
      `Engineering Departments at Government Polytechnic Washim (${departments.length} branches):\n` +
        departments.map((d) => `- ${d.name} (${d.code}) | Intake: ${d.intake}${d.hodName ? ` | HOD: ${d.hodName}` : ''}`).join('\n')
    );
  }

  const notices = await prisma.notice.findMany({
    where: {
      isPublic: true,
      ...(userDepartmentId ? { OR: [{ departmentId: null }, { departmentId: userDepartmentId }] } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { title: true, category: true, content: true, createdAt: true },
  });
  if (notices.length > 0) {
    sources.push('Official Notices');
    contextParts.push(
      'Latest Official Notices:\n' +
        notices.map((n) => `- [${n.category.toUpperCase()}] ${n.title} (${n.createdAt.toLocaleDateString('en-IN')}): ${n.content.slice(0, 180)}`).join('\n')
    );
  }

  const subjects = await prisma.subject.findMany({
    where: {
      isActive: true,
      ...(userDepartmentId ? { departmentId: userDepartmentId } : {}),
      ...(userSemester ? { semester: userSemester } : {}),
    },
    take: 12,
    select: { code: true, name: true, semester: true, credits: true },
  });
  if (subjects.length > 0) {
    sources.push('Courses & Subjects');
    contextParts.push(
      'Relevant Subjects:\n' + subjects.map((s) => `- ${s.code}: ${s.name} (Sem ${s.semester}, ${s.credits} credits)`).join('\n')
    );
  }

  const materials = await prisma.studyMaterial.findMany({
    where: {
      ...(userDepartmentId ? { departmentId: userDepartmentId } : {}),
      ...(userSemester ? { semester: userSemester } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 6,
    select: { title: true, category: true, semester: true, fileName: true },
  });
  if (materials.length > 0) {
    sources.push('Study Materials');
    contextParts.push(
      'Available Study Materials:\n' + materials.map((m) => `- ${m.title} (${m.category.replace('_', ' ')}, Sem ${m.semester})`).join('\n')
    );
  }

  const exams = await prisma.examTimetable.findMany({
    where: {
      ...(userDepartmentId ? { departmentId: userDepartmentId } : {}),
      ...(userSemester ? { semester: userSemester } : {}),
    },
    include: { subject: { select: { code: true, name: true } } },
    orderBy: { examDate: 'asc' },
    take: 6,
  });
  if (exams.length > 0) {
    sources.push('Exam Timetable');
    contextParts.push(
      'Upcoming Examinations:\n' +
        exams
          .map((e) => `- ${e.subject?.code || ''} ${e.subject?.name || 'Subject'} | ${e.examDate.toLocaleDateString('en-IN')} | ${e.startTime}-${e.endTime} | ${e.venue}`)
          .join('\n')
    );
  }

  const assignments = await prisma.assignment.findMany({
    where: {
      dueDate: { gte: new Date() },
      ...(userDepartmentId ? { departmentId: userDepartmentId } : {}),
      ...(userSemester ? { semester: userSemester } : {}),
    },
    include: { subject: { select: { name: true } } },
    orderBy: { dueDate: 'asc' },
    take: 5,
  });
  if (assignments.length > 0) {
    sources.push('Assignments');
    contextParts.push(
      'Upcoming Assignments:\n' +
        assignments.map((a) => `- ${a.title} (${a.subject?.name || 'General'}) | Due: ${a.dueDate.toLocaleDateString('en-IN')}`).join('\n')
    );
  }

  if (env.geminiApiKey) {
    try {
      const systemPrompt = `You are CollegeMate AI, the official academic assistant for Government Polytechnic Washim.
Answer clearly, helpfully, and concisely.
CRITICAL RULE: Never invent examination dates, official notices, faculty names, or college policies. Only cite verified facts from the CONTEXT below.`;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nVERIFIED COLLEGE CONTEXT:\n${contextParts.join('\n\n')}\n\nSTUDENT QUESTION: ${question}` }] }],
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { reply: text, sources, mode: 'gemini_rag' };
      }
    } catch (err) {
      console.error('[AI] Gemini API call failed, using verified local RAG:', (err as Error).message);
    }
  }

  if (q.includes('branch') || q.includes('department') || q.includes('course')) {
    return {
      reply: departments.length
        ? `Government Polytechnic Washim offers ${departments.length} engineering branches:\n` +
          departments.map((d, i) => `${i + 1}. ${d.name} (${d.code}) — Intake: ${d.intake}`).join('\n')
        : 'No department information is currently available in the database.',
      sources: ['Departments Directory'],
      mode: 'verified_local_rag',
    };
  }
  if (q.includes('exam') || q.includes('timetable') || q.includes('schedule')) {
    return {
      reply: exams.length
        ? 'Upcoming verified examinations:\n' +
          exams.map((e, i) => `${i + 1}. ${e.subject?.name || 'Subject'} (${e.subject?.code || ''}) — ${e.examDate.toLocaleDateString('en-IN')}, ${e.startTime} to ${e.endTime} at ${e.venue}`).join('\n')
        : 'Verified examination timetable information is not currently available in the portal.',
      sources: ['Exam Timetable'],
      mode: 'verified_local_rag',
    };
  }
  if (q.includes('notice') || q.includes('announcement') || q.includes('update')) {
    return {
      reply: notices.length
        ? 'Latest official notices:\n' + notices.map((n, i) => `${i + 1}. ${n.title} (${n.createdAt.toLocaleDateString('en-IN')}) — ${n.category}`).join('\n')
        : 'No official notices are published right now.',
      sources: ['Official Notices'],
      mode: 'verified_local_rag',
    };
  }
  if (q.includes('material') || q.includes('note') || q.includes('pdf') || q.includes('manual')) {
    return {
      reply: materials.length
        ? 'Available verified study materials:\n' + materials.map((m, i) => `${i + 1}. ${m.title} (${m.category.replace('_', ' ')}, Sem ${m.semester})`).join('\n')
        : 'No study materials are currently uploaded for your department/semester.',
      sources: ['Study Materials'],
      mode: 'verified_local_rag',
    };
  }
  if (q.includes('assignment') || q.includes('deadline') || q.includes('submit')) {
    return {
      reply: assignments.length
        ? 'Your upcoming assignments:\n' + assignments.map((a, i) => `${i + 1}. ${a.title} (${a.subject?.name || 'General'}) — Due: ${a.dueDate.toLocaleDateString('en-IN')}`).join('\n')
        : 'You have no upcoming assignments with open deadlines right now.',
      sources: ['Assignments'],
      mode: 'verified_local_rag',
    };
  }
  if (q.includes('subject') || q.includes('syllabus') || q.includes('credit')) {
    return {
      reply: subjects.length
        ? 'Your subjects:\n' + subjects.map((s, i) => `${i + 1}. ${s.code} — ${s.name} (Sem ${s.semester}, ${s.credits} credits)`).join('\n')
        : 'No verified subject list is currently available for your department and semester.',
      sources: ['Courses & Subjects'],
      mode: 'verified_local_rag',
    };
  }

  return {
    reply:
      `Hello! I'm CollegeMate AI for Government Polytechnic Washim (MySQL + Prisma RAG).\n` +
      `• Branches: ${departments.length} | Subjects: ${subjects.length} | Materials: ${materials.length}\n` +
      `• Assignments: ${assignments.length} | Exams: ${exams.length} | Notices: ${notices.length}\n\n` +
      `Try asking: "What are the branches in our college?", "Show my upcoming exams", or "List latest notices".`,
    sources,
    mode: 'verified_local_rag',
  };
}
