import React from 'react';
import { Layers, ArrowRight, Award, Compass, Landmark } from 'lucide-react';
import somaVillaImg from '../assets/soma_villa.png';
import brutalistPavilionImg from '../assets/brutalist_pavilion.png';
import kyotoTeaHouseImg from '../assets/kyoto_tea_house.png';

interface ProjectItem {
  id: string;
  name: string;
  location: string;
  style: string;
  area: string;
  image: string;
  year: string;
}

const PROJECTS: ProjectItem[] = [
  {
    id: 'soma',
    name: 'SOMA Cliffside Villa',
    location: 'Pacific Palisades, CA',
    style: 'Organic Modernism',
    area: '6,400 sq ft',
    image: somaVillaImg,
    year: '2025',
  },
  {
    id: 'brutalist',
    name: 'The Brutalist Pavilion',
    location: 'Schwarzwald, Germany',
    style: 'New Brutalism',
    area: '3,200 sq ft',
    image: brutalistPavilionImg,
    year: '2026',
  },
  {
    id: 'kyoto',
    name: 'Kyoto Sanctuary Tea House',
    location: 'Kyoto, Japan',
    style: 'Contemporary Sukiya-zukuri',
    area: '1,800 sq ft',
    image: kyotoTeaHouseImg,
    year: '2026',
  },
];

export const FeaturedProjects: React.FC = () => {
  return (
    <div className="space-y-12 animate-fade-in-up">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border-studio bg-panel-studio/60 p-8 md:p-12">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-accent-gold/5 blur-3xl" />
        <div className="relative z-10 space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-gold/30 bg-accent-gold/5 px-3 py-1 text-xs font-bold tracking-wider text-accent-gold uppercase">
            <Compass className="h-3 w-3" /> Atelier Showcase
          </div>
          <h1 className="font-serif text-3xl md:text-5xl font-bold leading-tight tracking-tight text-text-bright">
            Where Raw Elements Meet <span className="text-accent-gold italic font-bold">Poetic Form</span>
          </h1>
          <p className="text-text-muted text-sm md:text-base leading-relaxed">
            KREO Studio is an elite architectural practice dedicating its vision to bespoke residential spaces, sculptural pavilions, and deeply refined landscapes. We believe space is an experiential medium.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border border-border-studio bg-panel-studio/30 p-5 transition hover:border-accent-gold/30">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-gold/10 text-accent-gold">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-bright">18 Active</p>
            <p className="text-xs font-bold text-text-muted/90 uppercase tracking-wider">Global Commissions</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-border-studio bg-panel-studio/30 p-5 transition hover:border-accent-gold/30">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-gold/10 text-accent-gold">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-bright">4 International</p>
            <p className="text-xs font-bold text-text-muted/90 uppercase tracking-wider">Design Awards</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-border-studio bg-panel-studio/30 p-5 transition hover:border-accent-gold/30">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-gold/10 text-accent-gold">
            <Landmark className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-bright">3 Offices</p>
            <p className="text-xs font-bold text-text-muted/90 uppercase tracking-wider">SF • Tokyo • Zurich</p>
          </div>
        </div>
      </div>

      {/* Featured Projects Grid */}
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-text-bright">Monolithic Portfolio</h2>
            <p className="text-sm text-text-muted">Curated works exploring scale, concrete, and light.</p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-accent-gold uppercase tracking-widest hover:underline cursor-pointer">
            Explore Archive <ArrowRight className="h-3 w-3" />
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <div
              key={project.id}
              className="group relative overflow-hidden rounded-xl border border-border-studio bg-panel-studio transition-all duration-550 hover:-translate-y-1 hover:border-accent-gold/40 hover:shadow-2xl hover:shadow-accent-gold/5"
            >
              {/* Image Frame */}
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={project.image}
                  alt={project.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Gradient Overlay for card */}
              <div className="absolute inset-0 bg-gradient-to-t from-bg-studio via-transparent to-transparent opacity-80" />

              {/* Project Info */}
              <div className="p-5 relative z-10 space-y-3">
                <div className="flex items-center justify-between text-xs text-text-muted">
                  <span className="font-bold">{project.location}</span>
                  <span className="rounded-full border border-border-studio bg-bg-studio px-2 py-0.5 font-bold">{project.year}</span>
                </div>
                <h3 className="font-serif text-lg font-bold text-text-bright group-hover:text-accent-gold transition-colors">
                  {project.name}
                </h3>
                <div className="flex items-center justify-between border-t border-border-studio/60 pt-3 text-xs">
                  <span className="text-text-muted italic font-bold">{project.style}</span>
                  <span className="text-text-bright font-bold">{project.area}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
