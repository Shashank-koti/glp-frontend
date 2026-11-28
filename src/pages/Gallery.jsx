import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiMaximize2,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiActivity,
  FiLayers,
  FiCpu,
  FiShield,
  FiArrowRight,
  FiCamera,
  FiCheckCircle,
} from 'react-icons/fi';
import { FaFlask } from 'react-icons/fa';
import SEO from '../components/common/SEO';
import { galleryImages } from '../data/galleryData';

export default function Gallery() {
  const { t } = useTranslation();
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);

  // Keyboard navigation for Lightbox
  const handleKeyDown = useCallback(
    (e) => {
      if (activePhotoIndex === null) return;
      if (e.key === 'Escape') {
        setActivePhotoIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev + 1) % galleryImages.length);
      } else if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    },
    [activePhotoIndex]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    if (activePhotoIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [handleKeyDown, activePhotoIndex]);

  const activePhoto = activePhotoIndex !== null ? galleryImages[activePhotoIndex] : null;

  return (
    <div className="min-h-screen bg-[#F8FBFC]">
      <SEO
        title={t('galleryPage.rDInfrastructureLaboratoryGallery')}
        description={t('galleryPage.exploreGlpPharmaStandardsStateOfThe')}
        canonical="/gallery"
      />

      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-10 pb-8 sm:pb-12 overflow-hidden border-b border-[#E2EEF1] bg-white">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-72 bg-gradient-to-b from-[#E2F5F8]/40 via-transparent to-transparent pointer-events-none" />

        <div className="w-full max-w-[1550px] xl:w-[96%] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6">
            <Link to="/" className="hover:text-primary transition-colors">
              {t('navbar.home') || 'Home'}
            </Link>
            <span>/</span>
            <span className="text-[#084553] font-semibold">{t('galleryPage.breadcrumb') || 'Infrastructure & Gallery'}</span>
          </nav>

          <div className="max-w-4xl mx-auto text-center">
            {/* Pill Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#E2F5F8] text-[#0B7285] border border-[#BDE5EC] uppercase tracking-wider mb-4"
            >
              <FiActivity className="text-sm text-primary animate-pulse" />
              <span>{t('galleryPage.badge') || 'R&D Infrastructure & Research Facility'}</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#084553] font-heading tracking-tight mb-4 leading-tight"
            >
              {t('galleryPage.title') || 'State-of-the-Art'} <span className="text-primary">{t('galleryPage.titleHighlight') || 'Research & Synthesis'}</span> {t('galleryPage.titleEnd') || 'Laboratories'}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="text-base sm:text-lg text-slate-600 font-body leading-relaxed max-w-3xl mx-auto"
            >
              {t('galleryPage.subtitle') || "Take a visual tour inside GLP Pharma Standards' high-containment synthetic chemistry suites, preparative chromatography bays, and analytical testing laboratories located in Hyderabad, India."}
            </motion.p>
          </div>

          {/* Key Facility Highlights Ribbon */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-8 sm:mt-12 max-w-5xl mx-auto"
          >
            {[
              {
                icon: FaFlask,
                title: t('galleryPage.suitesTitle') || 'Synthetic Chemistry Suites',
                desc: t('galleryPage.suitesDesc') || 'Multi-step organic synthesis with digital fume hood exhaust systems',
              },
              {
                icon: FiLayers,
                title: t('galleryPage.purificationTitle') || 'Preparative Purification',
                desc: t('galleryPage.purificationDesc') || 'Automated flash chromatography & stationary phase column isolation',
              },
              {
                icon: FiCpu,
                title: t('galleryPage.analyticalTitle') || 'Analytical Instrumentation',
                desc: t('galleryPage.analyticalDesc') || 'Equipped for HPLC, LC-MS/MS, 1D/2D NMR & IR characterization',
              },
              {
                icon: FiShield,
                title: t('galleryPage.complianceTitle') || 'GLP & ISO 9001:2015',
                desc: t('galleryPage.complianceDesc') || 'Traceable reference materials with comprehensive COA documentation',
              },
            ].map((feature, idx) => {
              const IconComp = feature.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#F8FBFC] border border-[#E2EEF1] rounded-xl p-3.5 sm:p-4 hover:border-primary/50 hover:bg-white hover:shadow-md transition-all duration-300 group"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#E2F5F8] text-[#0B7285] group-hover:bg-primary group-hover:text-white flex items-center justify-center mb-2.5 transition-colors">
                    <IconComp className="text-base" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold font-heading text-[#084553] mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-body leading-snug line-clamp-2">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Main Gallery Section */}
      <section className="py-10 sm:py-16">
        <div className="w-full max-w-[1550px] xl:w-[96%] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* Section Toolbar / Caption Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8 sm:mb-10 pb-4 border-b border-[#E2EEF1]">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#E2F5F8] text-primary flex items-center justify-center">
                <FiCamera className="text-sm" />
              </div>
              <div>
                <span className="text-sm font-bold font-heading text-[#084553]">
                  {t('galleryPage.toolbarTitle') || 'Laboratory Facilities & Equipment'}
                </span>
                <span className="text-xs text-slate-500 block font-body">
                  {t('galleryPage.toolbarSubtitle') || `Showing all ${galleryImages.length} authentic facility photographs`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-body bg-white border border-[#E2EEF1] px-3 py-1.5 rounded-full self-start sm:self-auto shadow-2xs">
              <FiMaximize2 className="text-primary text-xs" />
              <span>{t('galleryPage.toolbarClickHint') || 'Click any image to view in high resolution'}</span>
            </div>
          </div>

          {/* Dynamic Masonry Gallery Grid */}
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
            {galleryImages.map((image, idx) => (
              <div
                key={image.id}
                onClick={() => setActivePhotoIndex(idx)}
                className="group relative rounded-2xl overflow-hidden bg-white border border-[#E2EEF1] shadow-sm hover:shadow-xl hover:border-primary/40 transition-all duration-300 cursor-pointer break-inside-avoid mb-6 flex flex-col"
              >
                {/* Image Container with WebP + JPG Fallback */}
                <div className="relative overflow-hidden bg-slate-100">
                  <picture>
                    <source srcSet={image.thumb} type="image/webp" />
                    <img
                      src={image.thumbFallback}
                      alt={t(`galleryPhotos.photo${image.id}.title`)}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-cover transform group-hover:scale-104 transition-transform duration-700 ease-out"
                    />
                  </picture>

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
                    <span className="bg-[#084553]/85 backdrop-blur-md text-[#DDF8FB] text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider border border-[#1AA3B6]/30 shadow-sm">
                      {t(`galleryPhotos.photo${image.id}.badge`)}
                    </span>
                    <span className="bg-black/55 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded-full border border-white/20">
                      {String(idx + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Subtle Center Hover View Indicator */}
                  <div className="absolute inset-0 bg-[#084553]/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10 pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-md text-[#084553] flex items-center justify-center shadow-lg transform scale-75 group-hover:scale-100 transition-transform duration-300">
                      <FiMaximize2 className="text-lg text-primary" />
                    </div>
                  </div>
                </div>

                {/* Permanent Clean Information Card */}
                <div className="p-4 sm:p-5 bg-white border-t border-[#E2EEF1]/80 flex flex-col flex-grow">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary font-heading">
                      {t(`galleryPhotos.photo${image.id}.category`)}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold font-heading text-[#084553] group-hover:text-primary transition-colors leading-snug mb-1.5">
                    {t(`galleryPhotos.photo${image.id}.title`)}
                  </h3>
                  <p className="text-xs text-slate-500 font-body leading-relaxed line-clamp-2 mb-3 flex-grow">
                    {t(`galleryPhotos.photo${image.id}.description`)}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-semibold text-primary group-hover:text-[#0B7285] transition-colors">
                    <span className="flex items-center gap-1.5">
                      <FiMaximize2 className="text-xs" /> {t('galleryPage.viewHighRes') || 'View High-Res Photo'}
                    </span>
                    <FiArrowRight className="text-sm group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Callout Banner */}
      <section className="pb-16 sm:pb-20">
        <div className="w-full max-w-[1550px] xl:w-[96%] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-[#084553] via-[#0B5668] to-[#084553] text-white p-6 sm:p-10 lg:p-12 shadow-xl border border-white/10">
            {/* Subtle background glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#DDF8FB] border border-white/15 mb-3">
                  <FaFlask className="text-xs text-primary-light" />
                  <span>{t('galleryPage.ctaBadge') || 'Custom Synthesis & Impurity Isolation'}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-white tracking-tight mb-3">
                  {t('galleryPage.ctaTitle') || 'Need Custom Impurity Standards or Analytical Characterization?'}
                </h2>
                <p className="text-sm sm:text-base text-slate-200 font-body leading-relaxed">
                  {t('galleryPage.ctaDesc') || 'Our Hyderabad R&D scientists and state-of-the-art synthetic facilities can synthesize, isolate, and supply target impurities and reference standards certified with comprehensive COA, HPLC, NMR, and Mass Spectrometry.'}
                </p>
                <div className="flex flex-wrap items-center gap-4 mt-4 text-xs sm:text-sm text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <FiCheckCircle className="text-primary text-sm" /> {t('galleryPage.ctaFeature1') || 'Multi-Step Synthesis'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FiCheckCircle className="text-primary text-sm" /> {t('galleryPage.ctaFeature2') || 'Regulatory Audit Ready'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FiCheckCircle className="text-primary text-sm" /> {t('galleryPage.ctaFeature3') || 'Milligram to Kilogram Scale'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 sm:gap-4 shrink-0">
                <Link
                  to="/quick-enquiry"
                  className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-[#0B7285] text-white px-6 py-3.5 rounded-xl font-bold font-heading text-sm transition-all shadow-lg hover:shadow-primary/30 group text-center"
                >
                  <span>{t('galleryPage.ctaButton') || 'Submit Quick RFQ / Enquiry'}</span>
                  <FiArrowRight className="text-base group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-6 py-3 rounded-xl font-semibold font-heading text-sm transition-colors text-center"
                >
                  {t('galleryPage.contactLabButton') || 'Contact Our Lab Team'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {activePhotoIndex !== null && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 select-none"
            onClick={() => setActivePhotoIndex(null)}
          >
            {/* Top Toolbar */}
            <div
              className="flex items-center justify-between text-white z-20 pb-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <span className="bg-white/15 backdrop-blur-md text-white text-xs font-mono px-3 py-1 rounded-full border border-white/20">
                  {activePhotoIndex + 1} / {galleryImages.length}
                </span>
                <span className="hidden sm:inline-block text-xs font-semibold uppercase tracking-wider text-[#1AA3B6] bg-primary/20 px-3 py-1 rounded-full border border-primary/30">
                  {t(`galleryPhotos.photo${activePhoto.id}.category`)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden md:inline-block text-xs text-slate-400 font-mono mr-2">
                  {t('galleryPage.escClose')}
                </span>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex(null)}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all border border-white/20 hover:scale-105"
                  title={t('galleryPage.closeEsc')}
                >
                  <FiX className="text-xl" />
                </button>
              </div>
            </div>

            {/* Central Main Image Area with Prev/Next controls */}
            <div
              className="relative flex-grow flex items-center justify-center overflow-hidden my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Prev Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhotoIndex(
                    (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                  );
                }}
                className="absolute left-1 sm:left-4 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-black/60 hover:bg-primary text-white flex items-center justify-center transition-all border border-white/20 hover:scale-110 shadow-xl"
                title={t('galleryPage.previousPhotoLeftArrow')}
              >
                <FiChevronLeft className="text-2xl" />
              </button>

              {/* High-Resolution Image Display with Key for AnimatePresence */}
              <motion.div
                key={activePhoto.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="max-h-[68vh] sm:max-h-[72vh] max-w-full flex items-center justify-center px-4"
              >
                <picture>
                  <source srcSet={activePhoto.image} type="image/webp" />
                  <img
                    src={activePhoto.fallbackImage}
                    alt={t(`galleryPhotos.photo${activePhoto.id}.title`)}
                    className="max-h-[68vh] sm:max-h-[72vh] max-w-full w-auto h-auto object-contain rounded-xl sm:rounded-2xl shadow-2xl border border-white/15"
                  />
                </picture>
              </motion.div>

              {/* Next Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhotoIndex((prev) => (prev + 1) % galleryImages.length);
                }}
                className="absolute right-1 sm:right-4 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-black/60 hover:bg-primary text-white flex items-center justify-center transition-all border border-white/20 hover:scale-110 shadow-xl"
                title={t('galleryPage.nextPhotoRightArrow')}
              >
                <FiChevronRight className="text-2xl" />
              </button>
            </div>

            {/* Bottom Caption & Interactive Thumbnail Ribbon */}
            <div
              className="z-20 pt-3 max-w-4xl mx-auto w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Photo Title & Description Card */}
              <div className="bg-black/60 backdrop-blur-md border border-white/15 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center mb-3">
                <span className="text-[11px] font-semibold text-primary uppercase tracking-wider block mb-1">
                  {t(`galleryPhotos.photo${activePhoto.id}.badge`)} &bull; {t(`galleryPhotos.photo${activePhoto.id}.category`)}
                </span>
                <h3 className="text-white font-bold font-heading text-sm sm:text-base leading-tight mb-1">
                  {t(`galleryPhotos.photo${activePhoto.id}.title`)}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-body leading-relaxed max-w-2xl mx-auto line-clamp-2">
                  {t(`galleryPhotos.photo${activePhoto.id}.description`)}
                </p>
              </div>

              {/* Scrollable Thumbnails Strip */}
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 scrollbar-none">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`shrink-0 w-12 h-10 sm:w-14 sm:h-11 rounded-lg overflow-hidden border-2 transition-all ${idx === activePhotoIndex
                      ? 'border-primary ring-2 ring-primary/40 scale-105'
                      : 'border-white/20 opacity-50 hover:opacity-100'
                      }`}
                  >
                    <img
                      src={img.thumbFallback}
                      alt={t(`galleryPhotos.photo${img.id}.title`)}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
