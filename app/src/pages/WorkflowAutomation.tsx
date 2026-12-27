import ServiceHero from '../components/ServiceHero';
import ProblemSection from '../sections/ProblemSection';
import RelatedWork from '../components/RelatedWork';
import { relatedWork } from '../content/relatedWork';
import ServiceDetails from '../components/ServiceDetails';
import HowItWorks from '../components/HowItWorks';
import AboutBlock from '../components/AboutBlock';
import Faq from '../components/Faq';
import ServiceSchema from '../components/ServiceSchema';
import ContactFooterSection from '../sections/ContactFooterSection';
import RouteSeo from './RouteSeo';
import { workflowAutomation as content } from '../content/services';

export default function WorkflowAutomation() {
  return (
    <>
      <RouteSeo
        title="Workflow Automation for Fresno Small Business | LocalFix"
        description="Custom workflow automation for Fresno & Central Valley small businesses — booking, inquiry routing, dashboards & integrations. Save 5–15 hours a week."
        canonical={content.url}
      />
      <ServiceSchema
        serviceType={content.schema.serviceType}
        name={content.schema.name}
        description={content.schema.description}
        url={content.url}
        breadcrumbName={content.schema.breadcrumbName}
      />
      <ServiceHero
        eyebrow="WORKFLOW AUTOMATION — FRESNO & CENTRAL VALLEY"
        headline="Workflow automation for"
        headlineAccent="Fresno businesses."
        // From about 1170px wide the headline is big enough that "Workflow automation"
        // is a few pixels too wide for its 732px box in Newsreader, though it still
        // fits in the fallback font, so the headline grew from two lines to three when
        // the font arrived. In a 680px box both fonts break it the same way, as the
        // real font does anyway: Workflow / automation for / Fresno businesses.
        headlineClassName="min-[1160px]:mx-auto min-[1160px]:max-w-[680px]"
        subheadline="Custom booking systems, customer inquiry automation, internal dashboards, and integrations built for Fresno small businesses. Save 5–15 hours a week."
        primaryCtaText="Get a Free Review"
        secondaryCtaText="Text me - (559) 389-8850"
      />
      <ProblemSection {...content.problem} stat={null} />
      <RelatedWork {...relatedWork.workflowAutomation} />
      <ServiceDetails {...content.details} />
      <HowItWorks />
      <AboutBlock />
      <Faq items={content.faqs} />
      <ContactFooterSection />
    </>
  );
}
