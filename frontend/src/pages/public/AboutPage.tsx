import { Award, CheckCircle2, Eye, Target } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">About Government Polytechnic Washim</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Government Polytechnic Washim is a premier technical institution committed to providing quality diploma
          engineering education across six core disciplines. Guided by our motto — “Building Skills... Shaping Careers...” —
          we combine strong fundamentals, practical laboratory training, and digital learning innovation.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="gpw-card p-6">
          <Eye className="w-6 h-6 text-brand-700 mb-3" />
          <h2 className="text-xl font-bold mb-2">Our Vision</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            To emerge as a center of excellence in diploma engineering education, nurturing technically proficient,
            innovative, and socially responsible professionals ready for industry and lifelong learning.
          </p>
        </div>
        <div className="gpw-card p-6">
          <Target className="w-6 h-6 text-brand-700 mb-3" />
          <h2 className="text-xl font-bold mb-2">Our Mission</h2>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" /> Deliver industry-aligned, hands-on diploma education.</li>
            <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" /> Promote digital literacy, research mindset, and innovation.</li>
            <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" /> Instill ethical values, leadership, and community responsibility.</li>
          </ul>
        </div>
      </div>

      <div className="gpw-card p-6">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-5 h-5 text-brand-700" />
          <h2 className="text-xl font-bold">Principal&apos;s Message &amp; Accreditation</h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          All six diploma programs are approved by AICTE, New Delhi and affiliated to the Maharashtra State Board of
          Technical Education (MSBTE), Mumbai. Our CollegeMate AI ecosystem empowers students and faculty with
          instant access to study resources, assignment tracking, examination timetables, and department administration.
        </p>
      </div>
    </div>
  );
}
