import { useTranslation } from 'react-i18next';
import Hero from '../components/home/Hero';
import CompanyIntro from '../components/home/CompanyIntro';
import NewlySynthesizedProducts from '../components/home/NewlySynthesizedProducts';
import Services from '../components/home/Services';
import LogisticsPartners from '../components/home/LogisticsPartners';
import OurClients from '../components/home/OurClients';
import GlobalTrust from '../components/home/GlobalTrust';
import SEO from '../components/common/SEO';

export default function Home() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <SEO
        title={t('home.pharmaceuticalImpurityStandardsApiImpurities')}
        description={t('home.glpPharmaStandardsIsAPremierManufacturer')}
        canonical="/"
      />
      <Hero />
      <CompanyIntro />
      <NewlySynthesizedProducts />
      <Services />
      <GlobalTrust />
      <OurClients />
      <LogisticsPartners />
    </div>
  );
}
