import { BookOpen, Cpu, FlaskConical, Wifi, Wrench } from 'lucide-react';

const facilities = [
  { title: 'Central Library', desc: 'Over 15,000+ technical books, journals, e-resources, and spacious reading hall.', icon: BookOpen },
  { title: 'Computer Laboratories', desc: 'Modern networked labs with high-speed internet and latest software stacks.', icon: Cpu },
  { title: 'Engineering Laboratories', desc: 'Dedicated labs for IT, Mechanical, Automobile, Civil, Electrical, and E&TC.', icon: FlaskConical },
  { title: 'Central Workshop', desc: 'Machining, welding, carpentry, fitting, and fabrication practice bays.', icon: Wrench },
  { title: 'Wi-Fi Enabled Campus', desc: 'Seamless academic connectivity across classrooms, labs, and seminar halls.', icon: Wifi },
];

export default function FacilitiesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Campus Facilities</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">Modern infrastructure supporting hands-on technical education.</p>
      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {facilities.map((f) => (
          <div key={f.title} className="gpw-card p-6">
            <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center mb-4">
              <f.icon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">{f.title}</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
