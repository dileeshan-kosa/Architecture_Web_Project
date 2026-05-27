import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, FileText, CheckCircle2, UserPlus } from 'lucide-react';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

const INITIAL_CLIENTS: Client[] = [
  {
    id: '1',
    name: 'Alexander van der Rohe',
    email: 'alexander.vdr@berlin-design.com',
    phone: '+49 30 9838 2831',
    notes: 'Inquiring for a modern brutalist countryside retreat. Budget flexible, prioritizes raw materials.',
  },
  {
    id: '2',
    name: 'Hana Kurosawa',
    email: 'hana@kurosawastudio.jp',
    phone: '+81 3 5555 0142',
    notes: 'Wants a minimalist waterfront wooden teahouse in Shizuoka. High focus on Zen rock landscaping.',
  },
];

export const ClientForm: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState(false);

  // Fetch clients from Fastify backend on mount
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/clients');
        if (response.ok) {
          const data = await response.json();
          setClients(data);
        } else {
          setClients(INITIAL_CLIENTS);
        }
      } catch (error) {
        console.warn('[Clients] Database server offline. Loading mock archives.');
        setClients(INITIAL_CLIENTS);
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
      phone: phone || null,
      notes: notes || null,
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
        // Insert returned object (which has the real Postgres UUID!)
        setClients((prev) => [savedClient, ...prev]);
        setSuccess(true);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to record client specs.');
      }
    } catch (error) {
      console.warn('[Clients] Database server offline. Performing offline save.');
      // Local fallback with simulated uuid format
      const localUuidClient: Client = {
        id: `offline-${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()}`,
        name,
        email,
        phone,
        notes,
      };
      setClients((prev) => [localUuidClient, ...prev]);
      setSuccess(true);
    }

    setName('');
    setEmail('');
    setPhone('');
    setNotes('');

    setTimeout(() => {
      setSuccess(false);
    }, 4000);
  };


  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 animate-fade-in-up">
      {/* Form Area */}
      <div className="lg:col-span-3 space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-bold text-text-bright">Client Registration</h2>
          <p className="text-sm text-text-muted">Add a new architectural client profile to the atelier records.</p>
        </div>

        {success && (
          <div className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-600">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <span className="font-medium text-emerald-800">Success!</span> Client directory record created successfully.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border-studio bg-panel-studio p-6 shadow-sm">
          {/* Name Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="client-name">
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

          {/* Email & Phone Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="client-email">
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

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="client-phone">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-muted/65">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  id="client-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +33 1 44 18 90 00"
                  className="w-full rounded-lg border border-accent-gold/45 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-text-bright placeholder-text-muted/40 outline-none transition focus:border-accent-gold focus:ring-1 focus:ring-accent-gold shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Notes Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold tracking-wider text-text-muted/90 uppercase" htmlFor="client-notes">
              Architectural & Project Notes
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3 text-text-muted/65">
                <FileText className="h-4 w-4" />
              </span>
              <textarea
                id="client-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Include design aesthetics, site details, zoning restrictions, material preferences..."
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

      {/* Directory Side Panel */}
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-text-bright">Active Commissions</h2>
          <p className="text-sm text-text-muted">Directory of clients in private archive.</p>
        </div>

        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {clients.map((client) => (
            <div
              key={client.id}
              className="group rounded-xl border border-border-studio bg-panel-studio p-4 transition-all duration-300 hover:border-accent-gold/30 hover:bg-bg-studio shadow-sm"
            >
              <div className="space-y-2">
                <h3 className="font-serif text-base font-bold text-text-bright group-hover:text-accent-gold transition-colors">
                  {client.name}
                </h3>
                <div className="space-y-1 text-xs font-semibold text-text-muted/95">
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 shrink-0" /> {client.email}
                  </p>
                  {client.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3 shrink-0" /> {client.phone}
                    </p>
                  )}
                </div>
                {client.notes && (
                  <p className="border-t border-border-studio pt-2 text-xs font-semibold italic text-text-muted line-clamp-3">
                    "{client.notes}"
                  </p>
                )}
              </div>
            </div>
          ))}

          {clients.length === 0 && (
            <div className="rounded-xl border border-dashed border-border-studio p-8 text-center text-sm font-bold text-text-muted">
              No client records in this studio database.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
