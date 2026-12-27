import { useCallback, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import {
  CompactProjectRow,
  ProjectCard,
  ProjectDetailsModal,
  ShippedToolRow,
} from '../components/ProjectShowcase';
import ContactFooterSection from '../sections/ContactFooterSection';
import RouteSeo from './RouteSeo';
import {
  categoryCounts,
  orderedProjects,
  shippedTools,
  totalShippedCount,
  workCategories,
  type Project,
  type WorkCategory,
} from '../content/projects';
import { caseStudyForProject } from '../content/caseStudies';

const inter = "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" as const;

// Page-level structured data: a Home -> Work breadcrumb, matching the
// pattern About and the service pages use.
const workSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://localfix.now/' },
    { '@type': 'ListItem', position: 2, name: 'My Work', item: 'https://localfix.now/work' },
  ],
};

const stats = [
  { value: `${totalShippedCount}`, label: 'projects shipped' },
  { value: `${orderedProjects.filter((project) => project.liveUrl).length}`, label: 'live public websites' },
  { value: 'EN · ES', label: 'bilingual builds' },
  { value: 'Web · Mobile · AI', label: 'in production' },
];

type Filter = 'all' | WorkCategory;

function isCategory(value: string | null): value is WorkCategory {
  return workCategories.some((category) => category.value === value);
}

// The filter lives in the URL (?type=), so /work?type=systems deep-links.
// useSyncExternalStore with a server snapshot of 'all' (the same pattern as
// the theme in App.tsx): prerendering and hydration both use 'all', so the
// prerendered HTML hydrates without a mismatch, and the URL is only read
// on the client after hydration.
const filterListeners = new Set<() => void>();

function subscribeFilter(listener: () => void) {
  filterListeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    filterListeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

function getFilterSnapshot(): Filter {
  const type = new URLSearchParams(window.location.search).get('type');
  return isCategory(type) ? type : 'all';
}

function getServerFilterSnapshot(): Filter {
  return 'all';
}

function setFilterInUrl(value: Filter) {
  const url = new URL(window.location.href);
  if (value === 'all') url.searchParams.delete('type');
  else url.searchParams.set('type', value);
  // Keep react-router's history state so its own bookkeeping is untouched.
  window.history.replaceState(window.history.state, '', url);
  filterListeners.forEach((listener) => listener());
}

const chips: { value: Filter; label: string; count: number }[] = [
  { value: 'all', label: 'All', count: totalShippedCount },
  ...workCategories.map((category) => ({ ...category, count: categoryCounts[category.value] })),
];

function GroupHeading({ overline, title, children }: { overline: string; title: string; children: ReactNode }) {
  return (
    <div style={{ maxWidth: '720px' }}>
      <span
        className="block"
        style={{
          fontFamily: "'Space Mono', 'Courier New', ui-monospace, monospace",
          fontSize: '12px',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--lf-muted)',
        }}
      >
        {overline}
      </span>
      <h2
        className="mt-3"
        style={{
          fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
          fontWeight: 600,
          fontSize: 'clamp(1.75rem, 3.5vw, 2.35rem)',
          color: 'var(--lf-ink)',
          letterSpacing: '-0.01em',
          lineHeight: 1.12,
        }}
      >
        {title}
      </h2>
      <p className="mt-2 sm:mt-3" style={{ fontFamily: inter, fontSize: '1rem', color: 'var(--lf-body)', lineHeight: 1.6 }}>
        {children}
      </p>
    </div>
  );
}

export default function Work() {
  // Re-render on router navigations within /work (e.g. /work?type=… -> /work)
  // so the snapshot below is re-read.
  useLocation();
  const filter = useSyncExternalStore(subscribeFilter, getFilterSnapshot, getServerFilterSnapshot);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const closeDetails = useCallback(() => setSelectedProject(null), []);

  const shown = (item: { category: WorkCategory }) => filter === 'all' || item.category === filter;
  const clientProjects = orderedProjects.filter((project) => project.origin === 'client' && shown(project));
  const clientTools = shippedTools.filter((tool) => tool.origin === 'client' && shown(tool));
  const productProjects = orderedProjects.filter((project) => project.origin === 'product' && shown(project));
  const inHouseProjects = orderedProjects.filter((project) => project.origin === 'in-house' && shown(project));
  const inHouseTools = shippedTools.filter((tool) => tool.origin === 'in-house' && shown(tool));
  const shownCount =
    clientProjects.length + clientTools.length + productProjects.length + inHouseProjects.length + inHouseTools.length;

  return (
    <>
      <RouteSeo
        title="My Work — Web Design & Software Portfolio | LocalFix"
        description="Browse the LocalFix portfolio — business websites, e-commerce stores, internal dashboards, mobile apps & AI tools built in Fresno, with real screenshots from production."
        canonical="https://localfix.now/work"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(workSchema) }}
      />

      {/* Compact hero — unlike the service pages, the work should be visible
          within the first scroll, so no full-viewport intro here. */}
      <section
        className="relative overflow-hidden"
        style={{ background: 'radial-gradient(ellipse at center, var(--lf-surface) 0%, var(--lf-surface-2) 100%)' }}
      >
        <div
          className="relative z-10 mx-auto px-6 pb-10 pt-[calc(64px+2.5rem)] text-center sm:pb-14 sm:pt-[calc(64px+4.5rem)]"
          style={{ maxWidth: '780px' }}
        >
          <span
            className="block"
            style={{
              fontFamily: inter,
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--lf-muted)',
            }}
          >
            MY WORK
          </span>

          <h1
            className="mt-6"
            style={{
              fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
              fontWeight: 700,
              fontSize: 'clamp(2.5rem, 6vw, 4.25rem)',
              lineHeight: 1.05,
              color: 'var(--lf-ink)',
              letterSpacing: '-0.02em',
            }}
          >
            <span>Every project here runs</span>{' '}
            <span style={{ color: 'var(--lf-accent)' }}>a real business.</span>
          </h1>

          <p
            className="mx-auto mt-6"
            style={{
              fontFamily: inter,
              fontSize: '1.125rem',
              color: 'var(--lf-body)',
              maxWidth: '640px',
              lineHeight: 1.65,
            }}
          >
            Websites, online stores, internal dashboards, mobile apps, and AI tools — captured
            straight from production, not from mockups.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:mt-10 sm:gap-3">
            {stats.map((stat) => (
              <span
                key={stat.label}
                className="inline-flex items-baseline gap-2 rounded-full bg-lf-card px-4 py-2"
                style={{ border: '1px solid var(--lf-line)' }}
              >
                <span
                  style={{
                    fontFamily: inter,
                    fontWeight: 700,
                    fontSize: '0.9375rem',
                    color: 'var(--lf-ink)',
                  }}
                >
                  {stat.value}
                </span>
                <span
                  style={{
                    fontFamily: inter,
                    fontSize: '0.8125rem',
                    color: 'var(--lf-on-ink-dim)',
                  }}
                >
                  {stat.label}
                </span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio, grouped by who it was built for and filterable by type.
          Everything renders in the prerendered HTML; the chips only narrow it. */}
      <section className="relative pb-14 pt-2 md:pb-24" style={{ background: 'var(--lf-surface)' }}>
        <div className="mx-auto px-6" style={{ maxWidth: '1200px' }}>
          <div role="group" aria-label="Filter projects by type" className="flex flex-wrap justify-center gap-2">
            {chips.map((chip) => {
              const active = filter === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilterInUrl(chip.value)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    active ? 'bg-lf-ink-btn text-lf-on-ink' : 'bg-lf-card text-lf-ink hover:text-lf-accent'
                  }`}
                  style={{ fontFamily: inter, border: `1px solid ${active ? 'var(--lf-ink-btn)' : 'var(--lf-line)'}` }}
                >
                  {chip.label}
                  <span className={active ? 'text-lf-on-ink-muted' : 'text-lf-muted'} style={{ fontWeight: 400 }}>
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="sr-only" aria-live="polite">
            {`Showing ${shownCount} ${shownCount === 1 ? 'project' : 'projects'}`}
          </p>

          {(clientProjects.length > 0 || clientTools.length > 0) && (
            <div className="mt-10 md:mt-16">
              <GroupHeading overline="Client work" title="Built for clients">
                Websites, online stores, and apps for clients, with the full story where there’s a case study.
              </GroupHeading>
              {clientProjects.length > 0 && (
                <div className="mt-6 grid grid-cols-1 gap-4 md:mt-8 md:grid-cols-2 md:gap-8">
                  {clientProjects.map((project, index) => (
                    <ProjectCard
                      key={project.slug}
                      project={project}
                      highlight={caseStudyForProject(project.slug)?.highlight}
                      lead={index === 0}
                      onOpenDetails={() => setSelectedProject(project)}
                    />
                  ))}
                </div>
              )}
              {clientTools.length > 0 && (
                <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
                  {clientTools.map((tool) => (
                    <ShippedToolRow key={tool.title} tool={tool} />
                  ))}
                </div>
              )}
            </div>
          )}

          {productProjects.length > 0 && (
            <div className="mt-12 md:mt-20">
              <GroupHeading overline="Products" title="My own products">
                Apps I’ve built as my own products rather than for a client.
              </GroupHeading>
              <div className="mt-6 grid grid-cols-1 gap-4 md:mt-8 md:grid-cols-2 md:gap-8">
                {productProjects.map((project) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    highlight={caseStudyForProject(project.slug)?.highlight}
                    onOpenDetails={() => setSelectedProject(project)}
                  />
                ))}
              </div>
            </div>
          )}

          {(inHouseProjects.length > 0 || inHouseTools.length > 0) && (
            <div className="mt-12 md:mt-20">
              <GroupHeading overline="Business systems" title="In-house business systems">
                In-house tools for production, quality, inventory, maintenance, and field sales. Company details
                stay private; happy to walk through any of them on a call.
              </GroupHeading>
              <div className="mt-6 grid grid-cols-1 gap-3 md:mt-8 md:grid-cols-2 md:gap-4">
                {inHouseProjects.map((project) => (
                  <CompactProjectRow
                    key={project.slug}
                    project={project}
                    onOpenDetails={() => setSelectedProject(project)}
                  />
                ))}
                {inHouseTools.map((tool) => (
                  <ShippedToolRow key={tool.title} tool={tool} />
                ))}
              </div>
            </div>
          )}

          <p
            className="mt-12 text-center"
            style={{
              fontFamily: inter,
              fontSize: '0.9375rem',
              color: 'var(--lf-muted)',
            }}
          >
            Some work is private or under NDA, but I can show more during a call.
          </p>
        </div>
      </section>

      {selectedProject && <ProjectDetailsModal project={selectedProject} onClose={closeDetails} />}

      <ContactFooterSection />
    </>
  );
}
