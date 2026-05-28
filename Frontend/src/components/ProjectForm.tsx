import React, { useState, useEffect } from 'react';
import { Layers, DollarSign, Calendar, Clock, CheckCircle2, Bookmark, FolderPlus, Edit2, Trash2, Check, X, FileSpreadsheet, Phone, MapPin, FileText } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  title: string;
  status: 'Concept' | 'In Development' | 'Under Construction' | 'Completed';
  budget: string;
  startDate: string;
  endDate: string;
  primaryPhone: string;
  secondaryPhone: string;
  addressLine1: string;
  addressLine2: string;
  province: string;
  district: string;
  remarks: string;
}

interface Client {
  id: string;
  name: string;
}

const formatDisplayBudget = (b: string | number) => {
  const budgetStr = String(b);
  if (budgetStr.startsWith('$')) return budgetStr;
  const num = parseFloat(budgetStr);
  return isNaN(num) ? budgetStr : `$${num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const SRI_LANKA_PROVINCES: Record<string, string[]> = {
  'Western': ['Colombo', 'Gampaha', 'Kalutara'],
  'Central': ['Kandy', 'Matale', 'Nuwara Eliya'],
  'Southern': ['Galle', 'Matara', 'Hambantota'],
  'Northern': ['Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu'],
  'Eastern': ['Trincomalee', 'Batticaloa', 'Ampara'],
  'North Western': ['Kurunegala', 'Puttalam'],
  'North Central': ['Anuradhapura', 'Polonnaruwa'],
  'Uva': ['Badulla', 'Monaragala'],
  'Sabaragamuwa': ['Ratnapura', 'Kegalle']
};

export const ProjectForm: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  
  // Registration form states
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<Project['status']>('Concept');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [remarks, setRemarks] = useState('');
  
  const [success, setSuccess] = useState(false);

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editStatus, setEditStatus] = useState<Project['status']>('Concept');
  const [editBudget, setEditBudget] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editPrimaryPhone, setEditPrimaryPhone] = useState('');
  const [editSecondaryPhone, setEditSecondaryPhone] = useState('');
  const [editAddressLine1, setEditAddressLine1] = useState('');
  const [editAddressLine2, setEditAddressLine2] = useState('');
  const [editProvince, setEditProvince] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editRemarks, setEditRemarks] = useState('');

  // Selected project for popup modal
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Fetch projects and clients from Fastify backend on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/projects');
        if (response.ok) {
          const data = await response.json();
          setProjects(data);
        }
      } catch (error) {
        console.warn('[Projects] Database server offline or fresh database starting.');
      }
    };

    const fetchClients = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/clients');
        if (response.ok) {
          const data = await response.json();
          setClients(data);
        }
      } catch (error) {
        console.warn('[Projects] Failed to fetch client directory.');
      }
    };

    fetchProjects();
    fetchClients();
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
      primaryPhone: primaryPhone || null,
      secondaryPhone: secondaryPhone || null,
      addressLine1: addressLine1 || null,
      addressLine2: addressLine2 || null,
      province: province || null,
      district: district || null,
      remarks: remarks || null,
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
        setProjects((prev) => [savedProject, ...prev]);
        setSuccess(true);
        
        // Reset form
        setName('');
        setTitle('');
        setStatus('Concept');
        setBudget('');
        setStartDate('');
        setEndDate('');
        setPrimaryPhone('');
        setSecondaryPhone('');
        setAddressLine1('');
        setAddressLine2('');
        setProvince('');
        setDistrict('');
        setRemarks('');

        setTimeout(() => {
          setSuccess(false);
        }, 4000);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to catalog project specs.');
      }
    } catch (error) {
      alert('Error connecting to backend database server.');
    }
  };

  const startEdit = (proj: Project) => {
    setEditingId(proj.id);
    setEditName(proj.name);
    setEditTitle(proj.title);
    setEditStatus(proj.status);
    setEditBudget(proj.budget);
    setEditStartDate(proj.startDate);
    setEditEndDate(proj.endDate);
    setEditPrimaryPhone(proj.primaryPhone || '');
    setEditSecondaryPhone(proj.secondaryPhone || '');
    setEditAddressLine1(proj.addressLine1 || '');
    setEditAddressLine2(proj.addressLine2 || '');
    setEditProvince(proj.province || '');
    setEditDistrict(proj.district || '');
    setEditRemarks(proj.remarks || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdate = async (id: string) => {
    if (!editName || !editTitle || !editBudget || !editStartDate || !editEndDate) return;

    const cleanBudgetStr = editBudget.replace(/[^0-9.]/g, '');
    const formattedBudget = editBudget.startsWith('$') ? editBudget : `$${Number(cleanBudgetStr).toLocaleString() || editBudget}`;

    const payload = {
      name: editName,
      title: editTitle,
      status: editStatus,
      budget: formattedBudget,
      startDate: editStartDate,
      endDate: editEndDate,
      primaryPhone: editPrimaryPhone || null,
      secondaryPhone: editSecondaryPhone || null,
      addressLine1: editAddressLine1 || null,
      addressLine2: editAddressLine2 || null,
      province: editProvince || null,
      district: editDistrict || null,
      remarks: editRemarks || null,
    };

    try {
      const response = await fetch(`http://localhost:3000/api/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const updatedProject = await response.json();
        setProjects((prev) => prev.map((p) => (p.id === id ? updatedProject : p)));
        setEditingId(null);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to update project specs.');
      }
    } catch (error) {
      alert('Error updating project record.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project specs page?')) return;

    try {
      const response = await fetch(`http://localhost:3000/api/projects/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== id));
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to delete project.');
      }
    } catch (error) {
      alert('Error deleting project record.');
    }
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

  // Cascading lists helper for active selections
  const activeDistricts = province ? SRI_LANKA_PROVINCES[province] : [];
  const activeEditDistricts = editProvince ? SRI_LANKA_PROVINCES[editProvince] : [];

  return (
    <div className="space-y-12 animate-fade-in-up">
      {/* Centered Form Area */}
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-1 text-center">
          <h2 className="font-serif text-3xl font-bold text-text-bright">Project Registration</h2>
          <p className="text-sm text-text-muted">Register a new architectural blueprint parameters page with granular site and timeline details.</p>
        </div>

        {success && (
          <div className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-600">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <span className="font-medium text-emerald-800">Success!</span> Project registration cataloged in database 'kreo_studio_2'.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-border-studio bg-panel-studio p-6 shadow-xs">
          
          {/* Name & Title Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-name">
                Project Code / Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Bookmark className="h-4 w-4" />
                </span>
                <select
                  id="proj-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold appearance-none shadow-xs"
                >
                  <option value="">Select Associated Client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.name} className="bg-panel-studio font-semibold text-text-bright">
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-title">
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
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-status">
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
                  <option value="Concept" className="bg-panel-studio font-semibold text-text-bright">Concept Design</option>
                  <option value="In Development" className="bg-panel-studio font-semibold text-text-bright">In Development</option>
                  <option value="Under Construction" className="bg-panel-studio font-semibold text-text-bright">Under Construction</option>
                  <option value="Completed" className="bg-panel-studio font-semibold text-text-bright">Completed</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-budget">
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
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-start-date">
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
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-end-date">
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

          {/* Contact Grid: Primary & Secondary Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-phone-primary">
                Primary Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  id="proj-phone-primary"
                  type="tel"
                  value={primaryPhone}
                  onChange={(e) => setPrimaryPhone(e.target.value)}
                  placeholder="e.g. +94 77 987 6543"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-phone-secondary">
                Secondary Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  id="proj-phone-secondary"
                  type="tel"
                  value={secondaryPhone}
                  onChange={(e) => setSecondaryPhone(e.target.value)}
                  placeholder="e.g. +94 11 987 6543"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Address Line 1 & Line 2 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-address-1">
                Project Site Address Line 1
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  id="proj-address-1"
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="e.g. 45A, Srimath Anagarika Dharmapala Mawatha"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-address-2">
                Project Site Address Line 2
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  id="proj-address-2"
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="e.g. Colombo 03"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Sri Lankan Province & District Cascading Selectors */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-province">
                Site Province (Sri Lanka)
              </label>
              <select
                id="proj-province"
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value);
                  setDistrict(''); // Reset district when province changes
                }}
                className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 px-3.5 text-sm font-semibold text-text-bright outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold appearance-none shadow-xs"
              >
                <option value="">Select Province</option>
                {Object.keys(SRI_LANKA_PROVINCES).map((prov) => (
                  <option key={prov} value={prov} className="bg-panel-studio text-text-bright font-semibold">{prov}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-district">
                Site District
              </label>
              <select
                id="proj-district"
                value={district}
                disabled={!province}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 px-3.5 text-sm font-semibold text-text-bright outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold appearance-none shadow-xs disabled:opacity-50 disabled:bg-bg-studio"
              >
                <option value="">Select District</option>
                {activeDistricts.map((dist) => (
                  <option key={dist} value={dist} className="bg-panel-studio text-text-bright font-semibold">{dist}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Remarks Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="proj-remarks">
              Remarks
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3 text-text-muted/65">
                <FileText className="h-4 w-4" />
              </span>
              <textarea
                id="proj-remarks"
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter blueprint remarks, material specs, site parameters..."
                className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold resize-none shadow-xs"
              />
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

      {/* Directory Table Area - Placed below form */}
      <div className="space-y-6">
        <div className="border-t border-border-studio pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-text-bright">Studio Register</h2>
            <p className="text-sm text-text-muted">Visual portfolio schedule catalog. Click rows to load detailed blueprints.</p>
          </div>
          <div className="text-xs font-bold px-3 py-1.5 rounded-full border border-border-studio bg-white text-text-muted shadow-xs shrink-0 self-start sm:self-auto">
            Total Projects: {projects.length}
          </div>
        </div>

        {/* Horizontal Data List / Table */}
        <div className="overflow-x-auto rounded-xl border border-border-studio bg-panel-studio shadow-sm">
          <table className="w-full text-left border-collapse min-w-[950px]">
            <thead>
              <tr className="border-b border-border-studio bg-bg-studio/50 text-xs font-bold uppercase tracking-wider text-text-muted/80">
                <th className="py-4 px-6 w-1/5">Project / Code</th>
                <th className="py-4 px-6 w-1/4">Commission Title</th>
                <th className="py-4 px-6 w-32">Status</th>
                <th className="py-4 px-6 w-32">Budget</th>
                <th className="py-4 px-6 w-44">Timeline</th>
                <th className="py-4 px-6 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-studio text-sm">
              {projects.map((proj) => {
                const isEditing = editingId === proj.id;
                return (
                  <React.Fragment key={proj.id}>
                    <tr
                      onClick={() => {
                        if (!isEditing) setSelectedProject(proj);
                      }}
                      className={`group cursor-pointer hover:bg-bg-studio/60 transition-colors ${
                        isEditing ? 'bg-accent-gold/5 hover:bg-accent-gold/5 border-b-0' : ''
                      }`}
                    >
                      <td className="py-4 px-6 font-semibold text-text-bright group-hover:text-accent-gold transition-colors">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent-gold/20 bg-accent-gold/5 text-accent-gold shrink-0">
                            <Bookmark className="h-3.5 w-3.5" />
                          </div>
                          <span className="truncate">{proj.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-text-muted/90">
                        <div className="flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-text-muted/50 shrink-0" />
                          <span className="truncate">{proj.title}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] tracking-wide uppercase font-bold shrink-0 ${getStatusColor(proj.status)}`}>
                          {proj.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-text-bright text-xs">
                        {formatDisplayBudget(proj.budget)}
                      </td>
                      <td className="py-4 px-6 font-semibold text-xs text-text-muted/90">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-text-muted/50 shrink-0" />
                          <span>
                            {proj.startDate} <span className="text-text-muted/65 font-normal">to</span> {proj.endDate}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                          {!isEditing && (
                            <>
                              <button
                                onClick={() => startEdit(proj)}
                                className="flex items-center justify-center p-2 rounded-lg border border-accent-gold/20 bg-accent-gold/5 text-accent-gold hover:bg-accent-gold/15 transition cursor-pointer"
                                title="Edit Project Specs"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(proj.id)}
                                className="flex items-center justify-center p-2 rounded-lg border border-rose-500/10 bg-rose-500/5 text-rose-500 hover:bg-rose-500/15 hover:text-rose-600 transition cursor-pointer"
                                title="Delete Project Specs"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Edit Panel Row */}
                    {isEditing && (
                      <tr className="bg-accent-gold/5 border-b border-border-studio" onClick={(e) => e.stopPropagation()}>
                        <td colSpan={6} className="p-6">
                          <div className="space-y-4 rounded-xl border border-accent-gold/25 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-border-studio pb-2 mb-3">
                              <h4 className="font-serif text-sm font-bold text-accent-gold uppercase tracking-wider flex items-center gap-1.5">
                                <Edit2 className="h-4 w-4" /> Edit Project Specs
                              </h4>
                              <span className="text-[10px] font-mono text-text-muted/65 select-all">UUID: {proj.id}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {/* Name / Code */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Project Code</label>
                                <select
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-2 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs bg-white"
                                >
                                  <option value="">Select Associated Client</option>
                                  {clients.map((client) => (
                                    <option key={client.id} value={client.name}>
                                      {client.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              {/* Title */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Commission Title</label>
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Status */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Status</label>
                                <select
                                  value={editStatus}
                                  onChange={(e) => setEditStatus(e.target.value as Project['status'])}
                                  className="w-full rounded-md border border-accent-gold/30 px-2 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs bg-white"
                                >
                                  <option value="Concept">Concept Design</option>
                                  <option value="In Development">In Development</option>
                                  <option value="Under Construction">Under Construction</option>
                                  <option value="Completed">Completed</option>
                                </select>
                              </div>
                              {/* Budget */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Budget</label>
                                <input
                                  type="text"
                                  value={editBudget}
                                  onChange={(e) => setEditBudget(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Start Date */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Start Date</label>
                                <input
                                  type="date"
                                  value={editStartDate}
                                  onChange={(e) => setEditStartDate(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* End Date */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">End Date</label>
                                <input
                                  type="date"
                                  value={editEndDate}
                                  onChange={(e) => setEditEndDate(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Primary Phone */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Primary Phone</label>
                                <input
                                  type="text"
                                  value={editPrimaryPhone}
                                  onChange={(e) => setEditPrimaryPhone(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Secondary Phone */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Secondary Phone</label>
                                <input
                                  type="text"
                                  value={editSecondaryPhone}
                                  onChange={(e) => setEditSecondaryPhone(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Address Line 1 */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Address Line 1</label>
                                <input
                                  type="text"
                                  value={editAddressLine1}
                                  onChange={(e) => setEditAddressLine1(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Address Line 2 */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Address Line 2</label>
                                <input
                                  type="text"
                                  value={editAddressLine2}
                                  onChange={(e) => setEditAddressLine2(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Province */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Site Province</label>
                                <select
                                  value={editProvince}
                                  onChange={(e) => {
                                    setEditProvince(e.target.value);
                                    setEditDistrict('');
                                  }}
                                  className="w-full rounded-md border border-accent-gold/30 px-2 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs bg-white"
                                >
                                  <option value="">Select Province</option>
                                  {Object.keys(SRI_LANKA_PROVINCES).map((prov) => (
                                    <option key={prov} value={prov}>{prov}</option>
                                  ))}
                                </select>
                              </div>
                              {/* District */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Site District</label>
                                <select
                                  value={editDistrict}
                                  disabled={!editProvince}
                                  onChange={(e) => setEditDistrict(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-2 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs bg-white disabled:opacity-50 disabled:bg-bg-studio"
                                >
                                  <option value="">Select District</option>
                                  {activeEditDistricts.map((dist) => (
                                    <option key={dist} value={dist}>{dist}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Remarks */}
                            <div className="space-y-1 mt-2">
                              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Remarks</label>
                              <textarea
                                value={editRemarks}
                                rows={2}
                                onChange={(e) => setEditRemarks(e.target.value)}
                                className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs resize-none"
                              />
                            </div>

                            {/* Control Buttons */}
                            <div className="flex justify-end gap-2.5 mt-3 pt-3 border-t border-border-studio">
                              <button
                                onClick={cancelEdit}
                                className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-border-studio hover:bg-bg-studio text-xs font-bold text-text-bright transition cursor-pointer shadow-2xs"
                              >
                                <X className="h-3.5 w-3.5" /> Cancel
                              </button>
                              <button
                                onClick={() => handleUpdate(proj.id)}
                                className="flex items-center justify-center gap-1 px-4 py-1.5 rounded-lg bg-accent-gold text-white hover:bg-accent-gold-hover text-xs font-bold transition cursor-pointer shadow-2xs"
                              >
                                <Check className="h-3.5 w-3.5" /> Save Changes
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}

              {projects.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm font-bold text-text-muted">
                    <div className="flex flex-col items-center gap-2">
                      <FileSpreadsheet className="h-8 w-8 text-text-muted/30 animate-pulse" />
                      <span>No project records registered in database 'kreo_studio_2'.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Elegant Popup Detail Modal */}
      {selectedProject && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border-studio bg-panel-studio shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border-studio bg-bg-studio/40 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent-gold/30 bg-accent-gold/5 text-accent-gold">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-text-bright">Project Blueprint</h3>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted/65 block mt-0.5">
                    Studio Catalog Archives
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-studio bg-white hover:bg-bg-studio text-text-muted hover:text-text-bright transition cursor-pointer shadow-2xs"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Project Name */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Project Code / Name
                  </span>
                  <span className="text-sm font-bold text-text-bright block font-serif">
                    {selectedProject.name}
                  </span>
                </div>

                {/* Commission Title */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Commission Title
                  </span>
                  <span className="text-sm font-bold text-text-bright block">
                    {selectedProject.title}
                  </span>
                </div>

                {/* Status */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Development Status
                  </span>
                  <span className="block mt-1">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] tracking-wide uppercase font-bold ${getStatusColor(selectedProject.status)}`}>
                      {selectedProject.status}
                    </span>
                  </span>
                </div>

                {/* Budget */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Allocated Budget
                  </span>
                  <span className="text-sm font-bold text-text-bright block flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-text-muted/50" /> {formatDisplayBudget(selectedProject.budget)}
                  </span>
                </div>

                {/* Timeline - Start Date */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Start Date
                  </span>
                  <span className="text-sm font-bold text-text-bright block flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-text-muted/50" /> {selectedProject.startDate}
                  </span>
                </div>

                {/* Timeline - End Date */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Estimated End Date
                  </span>
                  <span className="text-sm font-bold text-text-bright block flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-text-muted/50" /> {selectedProject.endDate}
                  </span>
                </div>

                {/* Contact Phone Numbers */}
                <div className="space-y-1.5 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Contact Phone Numbers
                  </span>
                  <div className="space-y-1 text-sm font-bold text-text-bright">
                    <p className="flex items-center gap-1.5">
                      <span className="text-[10px] bg-accent-gold/10 text-accent-gold px-1.5 py-0.5 rounded font-sans uppercase font-bold text-[9px] shrink-0">Primary</span>
                      {selectedProject.primaryPhone || 'Not provided'}
                    </p>
                    {selectedProject.secondaryPhone && (
                      <p className="flex items-center gap-1.5">
                        <span className="text-[10px] bg-text-muted/10 text-text-muted px-1.5 py-0.5 rounded font-sans uppercase font-bold text-[9px] shrink-0">Secondary</span>
                        {selectedProject.secondaryPhone}
                      </p>
                    )}
                  </div>
                </div>

                {/* UUID */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Blueprint Registry UUID
                  </span>
                  <span className="text-xs font-mono font-bold text-accent-gold block select-all">
                    {selectedProject.id}
                  </span>
                </div>
              </div>

              {/* Complete Address & Province/District */}
              <div className="space-y-3 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                  Project Mailing & Site Location
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-text-muted/70 uppercase block">Address Spec</span>
                    <p className="font-semibold text-text-bright leading-relaxed">
                      {selectedProject.addressLine1 || 'No address line 1'}<br />
                      {selectedProject.addressLine2}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-text-muted/70 uppercase block">Province & District Registry</span>
                    <p className="font-bold text-accent-gold">
                      {selectedProject.province ? `${selectedProject.province} Province` : 'Not configured'}<br />
                      <span className="text-text-bright text-xs font-semibold">{selectedProject.district ? `${selectedProject.district} District` : ''}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Remarks notes */}
              <div className="space-y-2 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                  Project Remarks
                </span>
                {selectedProject.remarks ? (
                  <p className="text-sm font-semibold text-text-bright whitespace-pre-wrap leading-relaxed font-serif italic border-l-2 border-accent-gold/45 pl-3">
                    "{selectedProject.remarks}"
                  </p>
                ) : (
                  <p className="text-xs text-text-muted/50 italic font-semibold">
                    No blueprint remarks or structural notes registered.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 border-t border-border-studio bg-bg-studio/40 px-6 py-4">
              <button
                onClick={() => setSelectedProject(null)}
                className="rounded-lg border border-border-studio bg-white px-4 py-2 text-xs font-bold text-text-bright hover:bg-bg-studio transition cursor-pointer shadow-2xs font-bold"
              >
                Close Blueprint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
