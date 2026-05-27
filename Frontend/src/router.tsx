import React from 'react';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  Link,
  useLocation,
} from '@tanstack/react-router';
import { FeaturedProjects } from './components/FeaturedProjects';
import { ClientForm } from './components/ClientForm';
import { ProjectForm } from './components/ProjectForm';
import { Compass, Users, Layers, ExternalLink, ShieldCheck } from 'lucide-react';

// Root Layout Component
const RootComponent: React.FC = () => {
  const location = useLocation();

  // Helper to determine if we are on index (neither client nor project is selected)
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-bg-studio text-text-muted bg-grid-pattern font-sans antialiased flex flex-col md:flex-row">
      {/* Sidebar - Left Section */}
      <aside className="w-full md:w-80 md:min-h-screen shrink-0 border-b md:border-b-0 md:border-r border-border-studio bg-panel-studio/80 backdrop-blur-xl flex flex-col justify-between p-6">
        <div className="space-y-8">
          {/* Brand Logo & Title */}
          <Link to="/" className="flex items-center gap-3 group outline-none">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-accent-gold/30 bg-accent-gold/5 text-accent-gold transition group-hover:border-accent-gold/80 group-hover:bg-accent-gold/15">
              <Compass className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <span className="font-serif text-lg tracking-widest text-text-bright uppercase block">
                KREO <span className="text-accent-gold font-light">Atelier</span>
              </span>
              <span className="text-[10px] tracking-wider text-text-muted/70 uppercase">
                Studio Catalog v1.0
              </span>
            </div>
          </Link>

          {/* Navigation Buttons Section */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold tracking-widest text-text-muted/85 uppercase px-3">
              Workspace Sections
            </p>

            <nav className="space-y-2">
              {/* Clients Button */}
              <Link
                to="/client"
                className="w-full flex items-center justify-between gap-3 rounded-lg px-4 py-3 text-lg font-bold transition-all duration-300 group outline-none [&.active]:bg-accent-gold/10 [&.active]:border-accent-gold/30 [&.active]:text-text-bright text-text-muted border border-transparent hover:border-border-studio hover:bg-bg-studio hover:text-text-bright"
              >
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-accent-gold" />
                  <span className="tracking-wide">Client Directory</span>
                </div>
                <div className="h-2 w-2 rounded-full bg-accent-gold opacity-0 group-[.active]:opacity-100 transition-opacity" />
              </Link>

              {/* Projects Button */}
              <Link
                to="/project"
                className="w-full flex items-center justify-between gap-3 rounded-lg px-4 py-3 text-lg font-bold transition-all duration-300 group outline-none [&.active]:bg-accent-gold/10 [&.active]:border-accent-gold/30 [&.active]:text-text-bright text-text-muted border border-transparent hover:border-border-studio hover:bg-bg-studio hover:text-text-bright"
              >
                <div className="flex items-center gap-3">
                  <Layers className="h-5 w-5 text-accent-gold" />
                  <span className="tracking-wide">Project Studio</span>
                </div>
                <div className="h-2 w-2 rounded-full bg-accent-gold opacity-0 group-[.active]:opacity-100 transition-opacity" />
              </Link>
            </nav>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 md:mt-0 pt-6 border-t border-border-studio space-y-4">
          {/* Active indicator */}
          {isHome && (
            <div className="rounded-lg border border-accent-gold/15 bg-accent-gold/5 p-3 text-xs text-accent-gold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="font-bold">Viewing default Studio Showcase</span>
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-text-muted/75">
            <span>© 2026 KREO ATELIER</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 hover:text-text-bright transition"
            >
              Docs <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      </aside>

      {/* Main Tab Area - Right Section */}
      <main className="flex-1 min-w-0 p-6 md:p-12 overflow-y-auto max-h-screen">
        <div className="max-w-6xl mx-auto">
          {/* TanStack Route Outlet */}
          <Outlet />
        </div>
      </main>
    </div>
  );
};

// Create Root Route
const rootRoute = createRootRoute({
  component: RootComponent,
});

// Home/Showcase Route (renders when neither client nor project button is selected)
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: FeaturedProjects,
});

// Client Form Route
const clientRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/client',
  component: ClientForm,
});

// Project Form Route
const projectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/project',
  component: ProjectForm,
});

// Register routes
const routeTree = rootRoute.addChildren([indexRoute, clientRoute, projectRoute]);

// Create Router instance
export const router = createRouter({
  routeTree,
});

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
