import { useTranslation } from 'react-i18next';
import AboutHero from '../components/about/AboutHero';
import MissionVision from '../components/about/MissionVision';
import CoreValues from '../components/about/CoreValues';
import GlobalInfrastructure from '../components/about/GlobalInfrastructure';
import CompliancePolicies from '../components/about/CompliancePolicies';
import SEO from '../components/common/SEO';

export default function About() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={t('about.aboutGlpPharmaStandardsPrecisionPurityIntegrity')}
        description={t('about.establishedIn2015InHyderabadIndiaGlp')}
        canonical="/about"
      />
      <AboutHero />
      <MissionVision />
      <CoreValues />
      <GlobalInfrastructure />
      <CompliancePolicies />
    </div>
  );
}
