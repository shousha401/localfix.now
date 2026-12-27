/** Real projects shown high on each service page (components/RelatedWork.tsx).
 *  Slugs are `projects.ts` slugs; each item links to its case study, or to
 *  the matching /work filter when it has none. */
export type RelatedWorkBlock = {
  heading: string;
  intro: string;
  projectSlugs: string[];
};

export const relatedWork = {
  fresnoWebDesign: {
    heading: 'Websites I’ve built for local businesses',
    intro: 'A few recent small business and community websites — each one live today.',
    projectSlugs: ['kings-county-water-district', 'avila-infrastructure', 'bullard-knights-softball'],
  },
  websiteFixes: {
    heading: 'Sites I’ve rebuilt and turned around',
    intro: 'Two recent projects that started with a website that wasn’t working for the business.',
    projectSlugs: ['pirata-goods', 'kings-county-water-district'],
  },
  workflowAutomation: {
    heading: 'Automation in daily use',
    intro: 'A spreadsheet schedule run over group texts, a paper production workflow, and a paper receiving log — each replaced with purpose-built software.',
    projectSlugs: ['staff-scheduling-tips-app', 'shoushabox-production-system', 'digital-receiving-log'],
  },
  aiChatbot: {
    heading: 'An AI platform I’ve built',
    intro: 'An AI research platform that answers from trusted documents instead of guessing.',
    projectSlugs: ['sanad-legal-ai-platform'],
  },
  appDevelopment: {
    heading: 'Apps I’ve built',
    intro: 'Apps for shop staff, delivery drivers, and the living-room TV — designed and built end to end.',
    projectSlugs: ['staff-scheduling-tips-app', 'shoushatv', 'delivery-verification-system'],
  },
} satisfies Record<string, RelatedWorkBlock>;
