import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, FileText, CheckCircle2, UserPlus, Edit2, Trash2, Check, X, FileSpreadsheet, MapPin } from 'lucide-react';

interface Client {
  id: string;
  name: string;
  email: string;
  primaryPhone: string;
  secondaryPhone: string;
  addressLine1: string;
  addressLine2: string;
  province: string;
  district: string;
  remarks: string;
}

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

export const ClientForm: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  
  // Registration form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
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
  const [editEmail, setEditEmail] = useState('');
  const [editPrimaryPhone, setEditPrimaryPhone] = useState('');
  const [editSecondaryPhone, setEditSecondaryPhone] = useState('');
  const [editAddressLine1, setEditAddressLine1] = useState('');
  const [editAddressLine2, setEditAddressLine2] = useState('');
  const [editProvince, setEditProvince] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editRemarks, setEditRemarks] = useState('');

  // Selected client for popup modal
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // Fetch clients from Fastify backend on mount
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/clients');
        if (response.ok) {
          const data = await response.json();
          setClients(data);
        }
      } catch (error) {
        console.warn('[Clients] Database server offline or fresh database starting.');
      }
    };
    fetchClients();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    const payload = {
      name,
      email,
      primaryPhone: primaryPhone || null,
      secondaryPhone: secondaryPhone || null,
      addressLine1: addressLine1 || null,
      addressLine2: addressLine2 || null,
      province: province || null,
      district: district || null,
      remarks: remarks || null,
    };

    try {
      const response = await fetch('http://localhost:3000/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const savedClient = await response.json();
        setClients((prev) => [savedClient, ...prev]);
        setSuccess(true);
        
        // Reset form
        setName('');
        setEmail('');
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
        alert(errorData.error || 'Failed to record client specs.');
      }
    } catch (error) {
      alert('Error connecting to backend database server.');
    }
  };

  const startEdit = (client: Client) => {
    setEditingId(client.id);
    setEditName(client.name);
    setEditEmail(client.email);
    setEditPrimaryPhone(client.primaryPhone || '');
    setEditSecondaryPhone(client.secondaryPhone || '');
    setEditAddressLine1(client.addressLine1 || '');
    setEditAddressLine2(client.addressLine2 || '');
    setEditProvince(client.province || '');
    setEditDistrict(client.district || '');
    setEditRemarks(client.remarks || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdate = async (id: string) => {
    if (!editName || !editEmail) return;

    const payload = {
      name: editName,
      email: editEmail,
      primaryPhone: editPrimaryPhone || null,
      secondaryPhone: editSecondaryPhone || null,
      addressLine1: editAddressLine1 || null,
      addressLine2: editAddressLine2 || null,
      province: editProvince || null,
      district: editDistrict || null,
      remarks: editRemarks || null,
    };

    try {
      const response = await fetch(`http://localhost:3000/api/clients/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const updatedClient = await response.json();
        setClients((prev) => prev.map((c) => (c.id === id ? updatedClient : c)));
        setEditingId(null);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to update client specs.');
      }
    } catch (error) {
      alert('Error updating client record.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client profile?')) return;

    try {
      const response = await fetch(`http://localhost:3000/api/clients/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setClients((prev) => prev.filter((c) => c.id !== id));
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to delete client record.');
      }
    } catch (error) {
      alert('Error deleting client record.');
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
          <h2 className="font-serif text-3xl font-bold text-text-bright">Client Registration</h2>
          <p className="text-sm text-text-muted">Add a new architectural client profile with full location and contact metrics.</p>
        </div>

        {success && (
          <div className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-600">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <span className="font-medium text-emerald-800">Success!</span> Client directory record created successfully in kreo_studio_2.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-border-studio bg-panel-studio p-6 shadow-xs">
          
          {/* Identity Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase font-sans" htmlFor="client-name">
                Full Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="client-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jean Nouvel"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase font-sans" htmlFor="client-email">
                Email Address *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="client-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. jean@nouvel.com"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Contact Grid: Primary & Secondary Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="client-phone-primary">
                Primary Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  id="client-phone-primary"
                  type="tel"
                  value={primaryPhone}
                  onChange={(e) => setPrimaryPhone(e.target.value)}
                  placeholder="e.g. +94 77 123 4567"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="client-phone-secondary">
                Secondary Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  id="client-phone-secondary"
                  type="tel"
                  value={secondaryPhone}
                  onChange={(e) => setSecondaryPhone(e.target.value)}
                  placeholder="e.g. +94 11 234 5678"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Address Line 1 & Line 2 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="client-address-1">
                Address Line 1
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  id="client-address-1"
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="e.g. 15/4, Park Terrace"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="client-address-2">
                Address Line 2
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  id="client-address-2"
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="e.g. Colombo 07"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Sri Lankan Province & District Cascading Selectors */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="client-province">
                Province (Sri Lanka)
              </label>
              <select
                id="client-province"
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
              <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="client-district">
                District
              </label>
              <select
                id="client-district"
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
            <label className="text-xs font-bold tracking-wider text-text-muted/95 uppercase" htmlFor="client-remarks">
              Remarks
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3 text-text-muted/65">
                <FileText className="h-4 w-4" />
              </span>
              <textarea
                id="client-remarks"
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter client remarks, site guidelines, architectural preferences..."
                className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold resize-none shadow-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-gold py-3 text-sm font-bold text-white hover:bg-accent-gold-hover transition-all cursor-pointer font-serif active:scale-[0.98]"
          >
            <UserPlus className="h-4 w-4" /> Save Client Profile
          </button>
        </form>
      </div>

      {/* Directory Table Area - Placed below form */}
      <div className="space-y-6">
        <div className="border-t border-border-studio pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-text-bright">Active Commissions</h2>
            <p className="text-sm text-text-muted">Directory of clients in private archive. Click rows to view full specsheets.</p>
          </div>
          <div className="text-xs font-bold px-3 py-1.5 rounded-full border border-border-studio bg-white text-text-muted shadow-xs shrink-0 self-start sm:self-auto">
            Total Records: {clients.length}
          </div>
        </div>

        {/* Horizontal Data List / Table */}
        <div className="overflow-x-auto rounded-xl border border-border-studio bg-panel-studio shadow-sm">
          <table className="w-full text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="border-b border-border-studio bg-bg-studio/50 text-xs font-bold uppercase tracking-wider text-text-muted/80">
                <th className="py-4 px-6 w-1/4">Name</th>
                <th className="py-4 px-6 w-1/4">Email Address</th>
                <th className="py-4 px-6 w-1/5">Primary Phone</th>
                <th className="py-4 px-6 w-1/5">Province & District</th>
                <th className="py-4 px-6 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-studio text-sm">
              {clients.map((client) => {
                const isEditing = editingId === client.id;
                return (
                  <React.Fragment key={client.id}>
                    <tr
                      onClick={() => {
                        if (!isEditing) setSelectedClient(client);
                      }}
                      className={`group cursor-pointer hover:bg-bg-studio/60 transition-colors ${
                        isEditing ? 'bg-accent-gold/5 hover:bg-accent-gold/5 border-b-0' : ''
                      }`}
                    >
                      <td className="py-4 px-6 font-semibold text-text-bright group-hover:text-accent-gold transition-colors">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent-gold/20 bg-accent-gold/5 text-accent-gold shrink-0">
                            <User className="h-3.5 w-3.5" />
                          </div>
                          <span className="truncate">{client.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-text-muted/90">
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-text-muted/50 shrink-0" />
                          <span className="truncate">{client.email}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-text-muted/90">
                        {client.primaryPhone ? (
                          <div className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-text-muted/50 shrink-0" />
                            <span className="truncate">{client.primaryPhone}</span>
                          </div>
                        ) : (
                          <span className="text-text-muted/40 italic font-medium">None</span>
                        )}
                      </td>
                      <td className="py-4 px-6 font-semibold text-text-muted/90">
                        {client.province ? (
                          <span className="bg-bg-studio border border-border-studio rounded-md px-2 py-1 text-xs font-bold text-accent-gold">
                            {client.province}, {client.district || 'All'}
                          </span>
                        ) : (
                          <span className="text-text-muted/45 italic font-medium">Not set</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                          {!isEditing && (
                            <>
                              <button
                                onClick={() => startEdit(client)}
                                className="flex items-center justify-center p-2 rounded-lg border border-accent-gold/20 bg-accent-gold/5 text-accent-gold hover:bg-accent-gold/15 transition cursor-pointer"
                                title="Edit Client"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(client.id)}
                                className="flex items-center justify-center p-2 rounded-lg border border-rose-500/10 bg-rose-500/5 text-rose-500 hover:bg-rose-500/15 hover:text-rose-600 transition cursor-pointer"
                                title="Delete Client"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>

                    {/* Highly Professional Expanded Edit Panel Row */}
                    {isEditing && (
                      <tr className="bg-accent-gold/5 border-b border-border-studio" onClick={(e) => e.stopPropagation()}>
                        <td colSpan={5} className="p-6">
                          <div className="space-y-4 rounded-xl border border-accent-gold/25 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-border-studio pb-2 mb-3">
                              <h4 className="font-serif text-sm font-bold text-accent-gold uppercase tracking-wider flex items-center gap-1.5">
                                <Edit2 className="h-4 w-4" /> Edit Client Specsheet
                              </h4>
                              <span className="text-[10px] font-mono text-text-muted/65 select-all">UUID: {client.id}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {/* Name */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Full Name</label>
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full rounded-md border border-accent-gold/30 px-3 py-1.5 text-xs font-semibold text-text-bright outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-2xs"
                                />
                              </div>
                              {/* Email */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Email</label>
                                <input
                                  type="email"
                                  value={editEmail}
                                  onChange={(e) => setEditEmail(e.target.value)}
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
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">Province</label>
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
                                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted/80">District</label>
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
                                onClick={() => handleUpdate(client.id)}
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

              {clients.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm font-bold text-text-muted">
                    <div className="flex flex-col items-center gap-2">
                      <FileSpreadsheet className="h-8 w-8 text-text-muted/30 animate-pulse" />
                      <span>No client records found in database 'kreo_studio_2'.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Elegant Popup Detail Modal */}
      {selectedClient && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in"
          onClick={() => setSelectedClient(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border-studio bg-panel-studio shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border-studio bg-bg-studio/40 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent-gold/30 bg-accent-gold/5 text-accent-gold">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-text-bright">Client Specsheet</h3>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted/65 block mt-0.5">
                    Studio Archive Registry
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedClient(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-studio bg-white hover:bg-bg-studio text-text-muted hover:text-text-bright transition cursor-pointer shadow-2xs"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Full Client Name
                  </span>
                  <span className="text-sm font-bold text-text-bright block font-serif">
                    {selectedClient.name}
                  </span>
                </div>

                {/* Database UUID */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Registry Identifier
                  </span>
                  <span className="text-xs font-mono font-bold text-accent-gold block select-all">
                    {selectedClient.id}
                  </span>
                </div>

                {/* Email */}
                <div className="space-y-1 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                  <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                    Email Address
                  </span>
                  <span className="text-sm font-bold text-text-bright flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-text-muted/50 shrink-0" /> {selectedClient.email}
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
                      {selectedClient.primaryPhone || 'Not provided'}
                    </p>
                    {selectedClient.secondaryPhone && (
                      <p className="flex items-center gap-1.5">
                        <span className="text-[10px] bg-text-muted/10 text-text-muted px-1.5 py-0.5 rounded font-sans uppercase font-bold text-[9px] shrink-0">Secondary</span>
                        {selectedClient.secondaryPhone}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Complete Address & Province/District */}
              <div className="space-y-3 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                  Studio Mailing & Site Location
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-text-muted/70 uppercase block">Address Spec</span>
                    <p className="font-semibold text-text-bright leading-relaxed">
                      {selectedClient.addressLine1 || 'No address line 1'}<br />
                      {selectedClient.addressLine2}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-text-muted/70 uppercase block">Province & District Registry</span>
                    <p className="font-bold text-accent-gold">
                      {selectedClient.province ? `${selectedClient.province} Province` : 'Not configured'}<br />
                      <span className="text-text-bright text-xs font-semibold">{selectedClient.district ? `${selectedClient.district} District` : ''}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Remarks notes */}
              <div className="space-y-2 rounded-xl border border-border-studio bg-bg-studio/20 p-4">
                <span className="text-[10px] font-bold tracking-widest text-text-muted/80 uppercase block">
                  Client Spec Remarks
                </span>
                {selectedClient.remarks ? (
                  <p className="text-sm font-semibold text-text-bright whitespace-pre-wrap leading-relaxed font-serif italic border-l-2 border-accent-gold/45 pl-3">
                    "{selectedClient.remarks}"
                  </p>
                ) : (
                  <p className="text-xs text-text-muted/50 italic font-semibold">
                    No client specifications or structural remarks registered.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 border-t border-border-studio bg-bg-studio/40 px-6 py-4">
              <button
                onClick={() => setSelectedClient(null)}
                className="rounded-lg border border-border-studio bg-white px-4 py-2 text-xs font-bold text-text-bright hover:bg-bg-studio transition cursor-pointer shadow-2xs font-bold"
              >
                Close Specsheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
