import { translateContent, localizedField } from '../i18n/content';
import { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import apiClient, { API_BASE_URL } from '../api/apiClient';
import {
  FiChevronRight,
  FiShield,
  FiDroplet,
  FiGlobe,
  FiGrid,
  FiAlertCircle,
  FiBox,
  FiMail
} from 'react-icons/fi';
import LiquidVialIcon from '../components/common/LiquidVialIcon';
import SEO from '../components/common/SEO';
import { useTranslation } from 'react-i18next';
import { getCategoryContent } from '../data/categoryContent';

const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), '#'];

export default function ProductCategoriesView() {
  const { t } = useTranslation();
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [groups, setGroups] = useState([]);
  // Initial fallback text matching the image structure
  const [category, setCategory] = useState(null);
  const categoryName = (category?.categoryName || 'API Impurities and Reference Standards')
    .replace('API IMPURITIES & REFERENCE STANDARDS', 'API Impurities & Reference Standards')
    .replace('API IMPURITIES AND REFERENCE STANDARDS', 'API Impurities and Reference Standards')
    .replace('API IMPURITIES', 'API Impurities');
  const categoryDescription = localizedField(t, category, 'description') || translateContent(t, 'High-quality pharmaceutical impurities and reference standards for accurate research and analysis.');
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentLetter = searchParams.get('letter') || 'All';
  const matchedCategory = getCategoryContent(categorySlug, t) || getCategoryContent(categoryName, t);
  const displayTitle = matchedCategory?.title || localizedField(t, category, 'categoryName') || translateContent(t, categoryName);
  const allParagraphs = matchedCategory?.paragraphs || [categoryDescription];
  const categorySections = Array.isArray(matchedCategory?.sections) ? matchedCategory.sections : [];
  const closingText = matchedCategory?.closingText || '';
  const hasExpandableOverview = allParagraphs.length > 1 || categorySections.length > 0 || Boolean(closingText);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch category details for the header
        const catRes = await axios.get(`${API_BASE_URL}/categories/${categorySlug}`);
        if (catRes.data.success) {
          setCategory(catRes.data.data);
        }

        // Fetch groups
        const res = await axios.get(`${API_BASE_URL}/categories/${categorySlug}/products`);
        if (res.data.success) {
          setGroups(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching product groups:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [categorySlug, currentLetter]);

  const handleLetterClick = (letter) => {
    if (letter === 'All') {
      searchParams.delete('letter');
    } else {
      searchParams.set('letter', letter);
    }
    setSearchParams(searchParams);
  };

  // Filter locally just in case backend doesn't support the letter param
  const filteredGroups = groups.filter(group => {
    let letterMatch = true;
    if (currentLetter !== 'All') {
      const name = group.heading || group.name || '';
      if (currentLetter === '#') letterMatch = !/^[a-zA-Z]/.test(name);
      else letterMatch = name.toUpperCase().startsWith(currentLetter);
    }
    return letterMatch;
  });

  // Keep ascending sort as default
  const sortedGroups = [...filteredGroups].sort((a, b) => {
    const nameA = a.heading || a.name || '';
    const nameB = b.heading || b.name || '';
    return nameA.localeCompare(nameB);
  });

  return (
    <div className="min-h-screen bg-[#F8FBFC] font-sans">
      <SEO
        title={translateContent(t, categoryName)}
        description={categoryDescription}
        canonical={`/product-categories-view/${categorySlug}`}
      />

      {/* 1. Hero Section */}
      <div
        className="w-full min-h-[360px] sm:min-h-[360px] bg-cover bg-center bg-no-repeat relative bg-white"
        style={{ backgroundImage: "url('/images/productsBG.png')" }}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-18 sm:pt-12 pb-14 sm:pb-20">
          <div className="max-w-[900px]">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-[15px] text-slate-700 font-medium mb-6 flex-wrap">
              <Link to="/" className="text-slate-600 hover:text-[#1AA3B6] transition-colors">{t('productCategoriesView.breadcrumbHome')}</Link>
              <FiChevronRight className="text-slate-400 text-[14px] mt-0.5" />
              <span className="text-slate-700 font-semibold">{t('productCategoriesView.pageTitle')}</span>
              <FiChevronRight className="text-slate-400 text-[14px] mt-0.5" />
              <span className="text-[#1AA3B6] font-semibold">{displayTitle}</span>
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#084553] mb-3">
              {translateContent(t, displayTitle)}
            </h1>

            <div className="text-slate-700 text-xs sm:text-[13.5px] max-w-[850px] mb-6 leading-relaxed font-normal">
              <div className="space-y-3">
                {(isDescExpanded ? allParagraphs : allParagraphs.slice(0, 1)).map((para, pIdx) => (
                  <p key={pIdx} className="leading-relaxed text-slate-700">{para}</p>
                ))}

                {isDescExpanded && categorySections.map((sec, sIdx) => (
                  <div key={sIdx} className="space-y-2 pt-1.5">
                    {sec.heading && (
                      <h3 className="font-bold text-[#084553] text-xs sm:text-[14px]">
                        {sec.heading}
                      </h3>
                    )}
                    {Array.isArray(sec.paragraphs) && sec.paragraphs.map((sp, spIdx) => (
                      <p key={spIdx} className="leading-relaxed text-slate-700">{sp}</p>
                    ))}
                  </div>
                ))}

                {isDescExpanded && closingText && (
                  <p className="leading-relaxed font-semibold text-[#084553] pt-1">
                    {closingText}
                  </p>
                )}
              </div>
              {hasExpandableOverview && (
                <button
                  onClick={() => setIsDescExpanded(!isDescExpanded)}
                  className="inline-flex items-center gap-1.5 text-[#0B7285] hover:text-[#084553] font-bold text-xs mt-3 transition-colors cursor-pointer"
                >
                  <span>{isDescExpanded ? t('productCategoriesView.showLess') : t('productCategoriesView.readFullOverviewTechnicalDetails')}</span>
                  <FiChevronRight className={`transition-transform duration-200 ${isDescExpanded ? '-rotate-90' : 'rotate-90'}`} />
                </button>
              )}
            </div>


            <div className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-10 overflow-x-auto scrollbar-hide pb-2 lg:pb-0">
              {/* Feature 1 */}
              <div className="flex items-center gap-3">
                <div className="w-[36px] h-[36px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0 border border-[#D9E8EC]">
                  <FiShield size={20} className="stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-[#12344D]">{t('productCategoriesView.trustedQualityTitle')}</h4>
                  <p className="text-[12px] text-slate-700 font-medium mt-0.5">{t('productCategoriesView.trustedQualityDesc')}</p>
                </div>
              </div>

              <div className="hidden md:block w-px h-10 bg-border"></div>

              {/* Feature 2 */}
              <div className="flex items-center gap-3">
                <div className="w-[36px] h-[36px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0 border border-[#D9E8EC]">
                  <FiDroplet size={20} className="stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-[#12344D]">{t('productCategoriesView.researchGradeTitle')}</h4>
                  <p className="text-[12px] text-slate-700 font-medium mt-0.5">{t('productCategoriesView.researchGradeDesc')}</p>
                </div>
              </div>

              <div className="hidden md:block w-px h-10 bg-border"></div>

              {/* Feature 3 */}
              <div className="flex items-center gap-3">
                <div className="w-[36px] h-[36px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0 border border-[#D9E8EC]">
                  <FiGlobe size={20} className="stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-[#12344D]">{t('productCategoriesView.globalComplianceTitle')}</h4>
                  <p className="text-[12px] text-slate-700 font-medium mt-0.5">{t('productCategoriesView.globalComplianceDesc')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Alphabet Navigation */}
      <div className="max-w-[1600px] mx-auto px-2 sm:px-4 lg:px-6 -mt-6 sm:-mt-12 relative z-20">
        <div className="bg-white/80 backdrop-blur-xl rounded-[18px] sm:rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-2 sm:p-3.5 border border-white/60">
          <div className="flex flex-col gap-2">
            <div className="flex items-center">
              <div className="flex-1 flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto scrollbar-hide min-w-0 px-0.5 sm:px-2 py-0.5" style={{ WebkitOverflowScrolling: 'touch' }}>
                <button
                  onClick={() => handleLetterClick('All')}
                  className={`flex-shrink-0 flex items-center justify-center gap-1 px-3.5 sm:px-5 h-[36px] sm:h-[42px] rounded-xl sm:rounded-full text-[13px] sm:text-[14.5px] font-extrabold transition-all duration-300 backdrop-blur-md cursor-pointer ${currentLetter === 'All'
                    ? 'bg-gradient-to-r from-[#1AA3B6] to-[#0B7285] text-white shadow-[0_4px_15px_rgba(26,163,182,0.3)] border-0 scale-102 sm:scale-105'
                    : 'bg-white hover:bg-[#F8FBFC] text-[#12344D] border border-gray-200 shadow-xs hover:shadow-sm hover:text-[#1AA3B6]'
                    }`}
                >
                  <FiGrid size={15} /> {t('gallery.tabs.all')}
                </button>

                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {alphabet.map(letter => {
                    const isActive = currentLetter === letter;
                    return (
                      <button
                        key={letter}
                        onClick={() => handleLetterClick(letter)}
                        className={`flex-shrink-0 w-[36px] h-[36px] sm:w-[42px] sm:h-[42px] flex items-center justify-center rounded-xl sm:rounded-[14px] text-[15px] sm:text-[17px] font-extrabold transition-all duration-300 backdrop-blur-md cursor-pointer ${isActive
                          ? 'bg-gradient-to-br from-[#1AA3B6] to-[#0B7285] text-white shadow-[0_4px_15px_rgba(26,163,182,0.3)] border-0 scale-105 sm:scale-110'
                          : 'bg-white hover:bg-[#F8FBFC] text-[#12344D] border border-gray-200 shadow-xs hover:shadow-sm hover:text-[#1AA3B6] hover:-translate-y-0.5'
                          }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* <div className='text-center align-center pt-5 '>
        <p className='text-[22px] font-bold text-[#1AA3B6]'>List of Parent API's</p>
      </div> */}

      {/* 3. Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 min-h-[40vh]">

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-[#EAF2F4] border-t-[#1AA3B6] rounded-full animate-spin"></div>
            <span className="mt-4 text-body font-medium">{t('products.loadingCat')}</span>
          </div>
        ) : sortedGroups.length === 0 ? (
          groups.length === 0 ? (
            <div className="py-16 sm:py-20 px-6 sm:px-10 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-[#EAF2F4] shadow-sm max-w-2xl mx-auto my-8">
              <h3 className="font-extrabold text-[#084553] text-2xl sm:text-3xl mb-2 tracking-tight">
                {t('products.noProdFound')}
              </h3>
              <p className="text-slate-700 text-sm sm:text-[15px] max-w-lg mb-6 leading-relaxed">
                {t('productCategoriesView.ourScientificTeamIsActivelyCataloguingAnd')}
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link
                  to="/quick-enquiry"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1AA3B6] hover:bg-[#0B7285] text-white font-bold text-xs sm:text-sm transition-all shadow-sm hover:shadow"
                >
                  <FiMail size={16} />
                  {t('productCategoriesView.enquireAboutThisCategory')}
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F8FBFC] hover:bg-[#EAF2F4] border border-[#D9E8EC] text-[#084553] font-semibold text-xs sm:text-sm transition-all"
                >
                  {t('productCategoriesView.contactTechnicalTeam')}
                </Link>
              </div>
            </div>
          ) : (
            <div className="py-20 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
              <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mb-6">
                <FiAlertCircle className="text-slate-300 text-4xl" />
              </div>
              <h3 className="font-bold text-[#084553] mb-2 text-2xl">{t('products.noCatFound', 'No Categories Found')}</h3>
              <p className="text-slate-700 mb-8 max-w-md text-base leading-relaxed">
                {t('products.noCatDesc', "We couldn't find any categories matching your selected letter.")}
              </p>
              <button
                onClick={() => handleLetterClick('All')}
                className="bg-[#1AA3B6] hover:bg-[#0B7285] text-white px-8 py-3.5 rounded-xl font-bold transition-all cursor-pointer shadow-sm"
              >
                {t('products.viewAll', 'View All')}
              </button>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {sortedGroups.map((group, idx) => (
              <Link
                to={`/products-view/${group.p_link}`}
                key={idx}
                className="bg-white rounded-[16px] p-3 lg:p-4 flex items-center justify-between shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_4px_25px_rgb(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-300 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-[36px] h-[36px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0">
                    <LiquidVialIcon size={20} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-[#12344D] text-[16px] font-bold leading-tight mb-0.5 group-hover:text-[#1AA3B6] transition-colors line-clamp-1">
                      {translateContent(t, group.heading || group.name)}
                    </h3>
                    <p className="text-slate-600 text-[11px] font-medium">{t('productCategoriesView.exploreProducts')}</p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-background flex items-center justify-center text-slate-400 shrink-0 group-hover:bg-[#1AA3B6] group-hover:text-white transition-colors">
                  <FiChevronRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
