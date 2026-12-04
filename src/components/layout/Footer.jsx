import { Link, useLocation } from 'react-router-dom';
import { FiMail, FiMapPin, FiLinkedin, FiInstagram, FiFacebook, FiPhone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { TbDeviceLandlinePhone } from 'react-icons/tb';
import { useTranslation } from 'react-i18next';
import navImg from "/navImg.png";

export default function Footer() {
  const { t } = useTranslation();
  const location = useLocation();

  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  const productCategoriesCol1 = [
    { key: 'apiImpurities', name: 'API Impurities & Reference Standards', path: '/product-categories-view/api-impurities-and-reference-standards' },
    { key: 'nitroso', name: 'Nitrosamine Impurities', path: '/products-view/Nitroso-Impurities' },
    { key: 'peptides', name: 'Peptides', path: '/products-view/Peptides' },
    { key: 'isotopes', name: 'Isotope Labelled Compounds', path: '/products-view/Isotope-Labelled-Compounds' },
    { key: 'metabolites', name: 'Drug Metabolites', path: '/products-view/Metabolites' },
    { key: 'cro', name: 'CRO Molecules', path: '/products-view/Cro-Molecules' },
  ];

  const productCategoriesCol2 = [
    { key: 'phytochemicals', name: 'Phytochemicals', path: '/products-view/Phytochemicals' },
    { key: 'intermediates', name: 'Pharmaceutical Intermediates', path: '/products-view/Intermediates' },
    { key: 'catalysts', name: 'Catalysts', path: '/products-view/Catalysts' },
    { key: 'fineChemicals', name: 'Fine Chemicals', path: '/products-view/Fine-Chemicals' },
    { key: 'agroChemicals', name: 'Agro Chemicals', path: '/products-view/Agro-Chemicals' },
  ];

  return (
    <footer className="relative bg-gradient-to-r from-[#031525] via-[#07243D] to-[#0E3A5D] pt-12 pb-6 border-t border-[#1AA3B6]/30 shadow-[0_-12px_40px_rgba(3,21,37,0.2)] overflow-hidden text-white">

      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 mb-8">
          {/* Company Info */}
          <div className="space-y-5 lg:col-span-3">
            <Link to="/" className="inline-block transition-transform hover:scale-105 duration-300 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-xl shadow-md border border-white/20">
              <img
                src={navImg}
                alt={t('footer.glpPharmaLogo')}
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="text-slate-200 font-normal text-[14.5px] leading-relaxed pr-2">
              {t('footer.desc')}
            </p>
            <div className="flex space-x-3 pt-1">
              <a href="#" aria-label="LinkedIn" className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-white/90 hover:bg-[#1AA3B6] hover:text-white hover:scale-110 transition-all duration-300">
                <FiLinkedin size={16} />
              </a>
              <a href="#" aria-label="Instagram" className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-white/90 hover:bg-[#1AA3B6] hover:text-white hover:scale-110 transition-all duration-300">
                <FiInstagram size={16} />
              </a>
              <a href="#" aria-label="Facebook" className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-white/90 hover:bg-[#1AA3B6] hover:text-white hover:scale-110 transition-all duration-300">
                <FiFacebook size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 lg:pl-2">
            <div className="mb-5">
              <h4 className="text-white font-extrabold text-lg tracking-wide">{t('footer.quickLinks')}</h4>
            </div>
            <ul className="space-y-3">
              <li><Link to="/about" className="text-slate-200 hover:text-white hover:translate-x-1.5 transition-all duration-200 text-[14.5px] font-medium inline-block">{t('footer.aboutUs')}</Link></li>
              <li><Link to="/careers" className="text-slate-200 hover:text-white hover:translate-x-1.5 transition-all duration-200 text-[14.5px] font-medium inline-block">{t('footer.careers')}</Link></li>
              <li><Link to="/gallery" className="text-slate-200 hover:text-white hover:translate-x-1.5 transition-all duration-200 text-[14.5px] font-medium inline-block">{t('footer.gallery')}</Link></li>
              <li><Link to="/contact" className="text-slate-200 hover:text-white hover:translate-x-1.5 transition-all duration-200 text-[14.5px] font-medium inline-block">{t('footer.contactUs')}</Link></li>
            </ul>
          </div>

          {/* Products - 2 Columns */}
          <div className="md:col-span-2 lg:col-span-4">
            <div className="mb-5">
              <h4 className="text-white font-extrabold text-lg tracking-wide">{t('footer.products', 'Products')}</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
              <ul className="space-y-2.5">
                {productCategoriesCol1.map((cat, idx) => (
                  <li key={idx}>
                    <Link
                      to={cat.path}
                      className="text-slate-200 hover:text-[#5CE1E6] hover:translate-x-1 transition-all duration-200 text-[13.5px] font-medium block leading-snug"
                    >
                      {t('categories.' + cat.key) || cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="space-y-2.5">
                {productCategoriesCol2.map((cat, idx) => (
                  <li key={idx}>
                    <Link
                      to={cat.path}
                      className="text-slate-200 hover:text-[#5CE1E6] hover:translate-x-1 transition-all duration-200 text-[13.5px] font-medium block leading-snug"
                    >
                      {t('categories.' + cat.key) || cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact Us */}
          <div className="lg:col-span-3">
            <div className="mb-5">
              <h4 className="text-white font-extrabold tracking-wide text-lg">{t('footer.contactUsTitle') || 'Contact Us'}</h4>
            </div>
            <ul className="space-y-4 text-slate-200 font-medium">
              <li className="flex items-start gap-3 group cursor-pointer">
                <div className="mt-0.5 w-7 h-7 rounded-lg bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-[#5CE1E6] group-hover:bg-[#1AA3B6] group-hover:text-white transition-all duration-300 shrink-0">
                  <FiMapPin size={13} />
                </div>
                <span className="text-[13.5px] sm:text-[14px] leading-relaxed text-slate-200 group-hover:text-white transition-colors break-words whitespace-pre-line">
                  {t('footer.companyAddress')}
                </span>
              </li>
              {/* Telephone */}
              <li className="flex items-center gap-3 group">
                <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-[#5CE1E6] group-hover:bg-[#1AA3B6] group-hover:text-white transition-all duration-300 shrink-0">
                  <TbDeviceLandlinePhone size={14} />
                </div>
                <a
                  href="tel:+914023074638"
                  className="font-heading text-[13.5px] sm:text-[14px] text-slate-200 group-hover:text-white hover:text-[#5CE1E6] transition-colors leading-none tabular-nums [font-feature-settings:'tnum']"
                >
                  +91 40 23074638
                </a>
              </li>

              {/* WhatsApp Number */}
              <li className="flex items-center gap-3 group">
                <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-[#5CE1E6] group-hover:bg-[#1AA3B6] group-hover:text-white transition-all duration-300 shrink-0">
                  <FiPhone size={13} />
                </div>
                <a
                  href="tel:+919866074638"
                  className="font-heading text-[13.5px] sm:text-[14px] text-slate-200 group-hover:text-white hover:text-[#5CE1E6] transition-colors leading-none tabular-nums [font-feature-settings:'tnum']"
                >
                  +91 9866074638
                </a>
              </li>

              {/* Call Number */}
              <li className="flex items-center gap-3 group">
                <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-[#5CE1E6] group-hover:bg-[#1AA3B6] group-hover:text-white transition-all duration-300 shrink-0">
                  <FaWhatsapp size={14} />
                </div>
                <a
                  href="https://wa.me/917093019389"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-heading text-[13.5px] sm:text-[14px] text-slate-200 group-hover:text-white hover:text-[#5CE1E6] transition-colors leading-none tabular-nums [font-feature-settings:'tnum']"
                >
                  +91 7093019389
                </a>
              </li>

              {/* Email */}
              <li className="flex items-start gap-3 group">
                <div className="mt-0.5 w-7 h-7 rounded-lg bg-white/10 border border-white/15 shadow-sm flex items-center justify-center text-[#5CE1E6] group-hover:bg-[#1AA3B6] group-hover:text-white transition-all duration-300 shrink-0">
                  <FiMail size={13} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <a
                    href="mailto:info@glppharmastandards.com"
                    className="text-[13px] sm:text-[14px] text-slate-200 group-hover:text-white hover:text-[#5CE1E6] transition-colors break-all sm:break-normal"
                  >
                    info@glppharmastandards.com
                  </a>
                  <a
                    href="mailto:rnd@glppharmastandards.com"
                    className="text-[13px] sm:text-[14px] text-slate-200 group-hover:text-white hover:text-[#5CE1E6] transition-colors break-all sm:break-normal"
                  >
                    rnd@glppharmastandards.com
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Regulatory Disclaimer Banner */}
        <div className="p-1.5 sm:p-2 text-center sm:text-left flex flex-col sm:flex-row items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white bg-red-600 border border-red-500 px-2.5 py-1 rounded shrink-0 shadow-xs">
            {t('footer.note')}
          </span>
          <p className="text-[12px] sm:text-[13px] text-slate-300 leading-relaxed font-normal">
            {t('footer.allProductsSuppliedByGlpPharmaStandards')}
          </p>
        </div>

        <div className="border-t border-white/10 pt-4 flex flex-col md:flex-row justify-between items-center gap-3 text-xs sm:text-[14.5px] text-slate-300 font-medium text-center md:text-left">
          <p>&copy; {new Date().getFullYear()} {t('footer.glpPharmaStandardsAllRightsReserved')}</p>
          <div className="flex space-x-6">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">{t('footer.privacyPolicy')}</Link>
            <Link to="/terms" className="hover:text-white transition-colors">{t('footer.termsOfService')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
