import React, { useState, useEffect } from 'react';
import { Layers, DollarSign, Calendar, Clock, CheckCircle2, Bookmark, FolderPlus } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  title: string;
  status: 'Concept' | 'In Development' | 'Under Construction' | 'Completed';
  budget: string;
  startDate: string;
  endDate: string;
}

const formatDisplayBudget = (b: string | number) => {
  const budgetStr = String(b);
  if (budgetStr.startsWith('$')) return budgetStr;
  const num = parseFloat(budgetStr);
  return isNaN(num) ? budgetStr : `$${num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const INITIAL_PROJECTS: Project[] = [
  {
    id: '1',
    name: 'SOMA Cliffside Villa',
    title: 'Luxury Residential Commission',
    status: 'In Development',
    budget: '$3,800,000',
    startDate: '2025-03-01',
    endDate: '2026-11-30',
  },
  {
    id: '2',
    name: 'Kyoto Sanctuary Tea House',
    title: 'Minimalist Cultural Landmark',
    status: 'Under Construction',
    budget: '$950,000',
    startDate: '2025-06-15',
    endDate: '2026-08-20',
  },
];

export const ProjectForm: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<Project['status']>('Concept');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [success, setSuccess] = useState(false);

  // Fetch projects from Fastify backend on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/projects');
        if (response.ok) {
          const data = await response.json();
          setProjects(data);
        } else {
          setProjects(INITIAL_PROJECTS);
        }
      } catch (error) {
        console.warn('[Projects] Database server offline. Loading mock specs.');
        setProjects(INITIAL_PROJECTS);
      }
    };
    fetchProjects();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !title || !budget || !startDate || !endDate) return;

    // Formatting budget if user forgets dollar sign
    const formattedBudget = budget.startsWith('$') ? budget : `$${Number(budget).toLocaleString() || budget}`;

    const payload = {
      name,
      title,
      status,
      budget: formattedBudget,
      startDate,
      endDate,
    };

    try {
      const response = await fetch('http://localhost:3000/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const savedProject = await response.json();
        // Insert returned project (which has the real Postgres UUID!)
        setProjects((prev) => [savedProject, ...prev]);
        setSuccess(true);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to catalog project specs.');
      }
    } catch (error) {
      console.warn('[Projects] Database server offline. Performing offline save.');
      // Local fallback with simulated uuid format
      const localUuidProject: Project = {
        id: `offline-${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()}`,
        name,
        title,
        status,
        budget: formattedBudget,
        startDate,
        endDate,
      };
      setProjects((prev) => [localUuidProject, ...prev]);
      setSuccess(true);
    }

    setName('');
    setTitle('');
    setStatus('Concept');
    setBudget('');
    setStartDate('');
    setEndDate('');

    setTimeout(() => {
      setSuccess(false);
    }, 4000);
  };


  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'Concept':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'In Development':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'Under Construction':
        return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'Completed':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 animate-fade-in-up">
      {/* Form Area */}
      <div className="lg:col-span-3 space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-bold text-text-bright">Project Registration</h2>
          <p className="text-sm text-text-muted">Register a new architectural blueprint parameters page.</p>
        </div>

        {success && (
          <div className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-600">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <span className="font-medium text-emerald-800">Success!</span> Project registration cataloged in atelier records.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border-studio bg-panel-studio p-6 shadow-sm">
          {/* Name & Title Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="proj-name">
                Project Code / Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Bookmark className="h-4 w-4" />
                </span>
                <input
                  id="proj-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. SOMA Villa"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="proj-title">
                Commission Title *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Layers className="h-4 w-4" />
                </span>
                <input
                  id="proj-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Waterfront Residence"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Status & Budget Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="proj-status">
                Development Status *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Clock className="h-4 w-4" />
                </span>
                <select
                  id="proj-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Project['status'])}
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold appearance-none shadow-xs"
                >
                  <option value="Concept" className="bg-panel-studio font-semibold">Concept Design</option>
                  <option value="In Development" className="bg-panel-studio font-semibold">In Development</option>
                  <option value="Under Construction" className="bg-panel-studio font-semibold">Under Construction</option>
                  <option value="Completed" className="bg-panel-studio font-semibold">Completed</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="proj-budget">
                Allocated Budget *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <DollarSign className="h-4 w-4" />
                </span>
                <input
                  id="proj-budget"
                  type="text"
                  required
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 2,400,000"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Dates Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="proj-start-date">
                Start Date *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Calendar className="h-4 w-4" />
                </span>
                <input
                  id="proj-start-date"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="proj-end-date">
                End Date *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Calendar className="h-4 w-4" />
                </span>
                <input
                  id="proj-end-date"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-gold py-3 text-sm font-bold text-white hover:bg-accent-gold-hover transition-all cursor-pointer font-serif active:scale-[0.98]"
          >
            <FolderPlus className="h-4 w-4" /> Register Project Specs
          </button>
        </form>
      </div>

      {/* Directory Side Panel */}
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-text-bright">Studio Register</h2>
          <p className="text-sm text-text-muted">Visual portfolio schedule catalog.</p>
        </div>

        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="group rounded-xl border border-border-studio bg-panel-studio p-4 transition-all duration-300 hover:border-accent-gold/30 hover:bg-bg-studio shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-base font-bold text-text-bright group-hover:text-accent-gold transition-colors truncate">
                    {proj.name}
                  </h3>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] tracking-wide uppercase font-bold shrink-0 ${getStatusColor(proj.status)}`}>
                    {proj.status}
                  </span>
                </div>

                <p className="text-xs font-bold text-text-muted/90 line-clamp-1">{proj.title}</p>

                <div className="grid grid-cols-2 gap-2 border-t border-border-studio pt-2 text-[11px]">
                  <div>
                    <span className="text-text-muted/80 font-bold block">Budget</span>
                    <span className="text-text-bright font-bold">{formatDisplayBudget(proj.budget)}</span>
                  </div>
                  <div>
                    <span className="text-text-muted/80 font-bold block">Timeline</span>
                    <span className="text-text-bright block font-bold">
                      {proj.startDate} <span className="text-text-muted font-light">to</span> {proj.endDate}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {projects.length === 0 && (
            <div className="rounded-xl border border-dashed border-border-studio p-8 text-center text-sm font-bold text-text-muted">
              No active architecture commissions registered.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
