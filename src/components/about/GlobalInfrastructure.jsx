import { motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiClock,
  FiPackage,
  FiFileText,
  FiCpu,
  FiHeadphones,
  FiGlobe,
  FiAward
} from 'react-icons/fi';
import { useTranslation } from 'react-i18next';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "tween", duration: 0.4 }
  },
};

export default function GlobalInfrastructure() {
  const { t } = useTranslation();

  const advantages = [
    {
      icon: FiClock,
      title: t('about.11YearsSynthesisExperience'),
      desc: t('about.provenTrackRecordInSynthesizingIsolatingAnd'),
    },
    {
      icon: FiPackage,
      title: t('about.20000StandardsInReadyStock'),
      desc: t('about.extensiveInventoryOfApiImpuritiesAndPharmaceutical'),
    },
    {
      icon: FiAward,
      title: t('about.specializedNitrosamineCustomCapabilities'),
      desc: t('about.dedicatedExpertiseInNitrosaminesNdsrisPeptidesStable'),
    },
    {
      icon: FiFileText,
      title: t('about.comprehensiveAnalyticalCharacterization'),
      desc: t('about.completeDocumentationIncludingCoaAndStructureElucidation'),
    },
    {
      icon: FiCpu,
      title: t('about.isolationUnknownImpurityElucidation'),
      desc: t('about.specializedIsolationAndAnalyticalElucidationOfComplex'),
    },
    {
      icon: FiHeadphones,
      title: t('about.responsiveTechnicalSupport'),
      desc: t('about.promptAndDedicatedSupportFromExperiencedDoctoral'),
    },
    {
      icon: FiGlobe,
      title: t('about.globalReachAcross50Countries'),
      desc: t('about.supplyingExportCompliantReferenceMaterialsTo1'),
    }
  ];

  const stats = [
    { number: "11+", label: t('about.yearsExperience'), sub: t('about.since2015') },
    { number: "20K+", label: t('about.readyStockStandards'), sub: t('about.immediateDispatch') },
    { number: "1,100+", label: t('about.globalClients'), sub: t('about.pharmaBiotechCros') },
    { number: "50+", label: t('home.globalTrust.countriesServed'), sub: t('about.across6Continents') }
  ];

  return (
    <section className="py-18 sm:py-20 lg:py-24 bg-white relative overflow-hidden border-t border-[#EAF2F4]">
      {/* Decorative gradient accents */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-[1500px] xl:w-[96%] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-7 sm:mb-9">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-2.5">
            <FiAward className="text-sm" />
            {t('about.whyChoose.badge') || 'Key Advantages'}
          </div>
          <h2 className="font-extrabold text-[#12344D] text-2xl sm:text-3xl md:text-[2rem] tracking-tight mb-2.5">
            {t('about.whyChoose.title') || 'Why Choose GLP Pharma Standards?'}
          </h2>
          <p className="text-slate-700 font-medium text-sm sm:text-base leading-relaxed">
            {t('about.whyChoose.desc')}
          </p>
        </div>

        {/* Top 4 Metrics Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-7 sm:mb-9">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.35 }}
              className="bg-gradient-to-br from-[#F8FBFC] to-white border border-[#E2E8F0] p-3 rounded-xl text-center shadow-xs hover:shadow-sm hover:border-primary/40 transition-all duration-300"
            >
              <div className="font-black text-transparent bg-clip-text bg-gradient-to-br from-[#1AA3B6] to-[#084553] text-xl sm:text-2xl lg:text-[28px] mb-0.5">
                {stat.number}
              </div>
              <div className="text-[#12344D] font-bold text-xs sm:text-sm leading-tight">
                {stat.label}
              </div>
              <div className="text-slate-500 text-[11px] sm:text-xs mt-0.5 font-medium">
                {stat.sub}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Advantages Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
        >
          {advantages.map((adv, idx) => {
            const Icon = adv.icon;
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="group relative bg-[#F8FBFC] hover:bg-white rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] hover:border-primary/40 shadow-2xs hover:shadow-xs transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex  gap-3 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] shadow-xs flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Icon className="text-lg" />
                    </div>
                    <h3 className="font-bold text-[#12344D] text-lg mb-2 group-hover:text-primary transition-colors">
                      {adv.title}
                    </h3>
                  </div>

                  <p className="text-slate-700 text-sm sm:text-[14.5px] leading-relaxed font-normal">
                    {adv.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
}
