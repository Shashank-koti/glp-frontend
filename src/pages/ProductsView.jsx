import { translateContent, localizedField } from '../i18n/content';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import apiClient, { API_BASE_URL } from '../api/apiClient';
import { FiChevronRight, FiGrid, FiInfo, FiStar, FiTag, FiAlertCircle, FiShoppingCart, FiCheck, FiBox, FiCheckCircle, FiTool, FiClock, FiFilter, FiShield, FiGlobe, FiHeart, FiMail } from 'react-icons/fi';
import { TbAtom, TbTestPipe } from 'react-icons/tb';
import { FaFlask, FaBalanceScale, FaWhatsapp } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useWishlist } from '../context/WishlistContext';
import { LuPanelRightDashed } from 'react-icons/lu';
import ProductShareButton from '../components/common/ProductShareButton';
import SEO from '../components/common/SEO';
import { getCategoryContent } from '../data/categoryContent';

const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), '#'];

const HexagonIcon = () => (
  <div className="relative w-16 h-16 flex items-center justify-center mx-auto mb-3 mt-1">
    <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full drop-shadow-sm">
      <polygon
        points="50 5, 90 25, 90 75, 50 95, 10 75, 10 25"
        fill="#F8FBFC"
        stroke="#DDF8FB"
        strokeWidth="2"
      />
    </svg>
    <svg className="w-6 h-6 text-[#0B7285] relative z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 10l-3-2v-4" />
      <path d="M18 10l3-2v-4" />
      <path d="M12 22l-5-3v-6l5-3 5 3v6z" />
      <circle cx="3" cy="3" r="1" fill="currentColor" />
      <circle cx="21" cy="3" r="1" fill="currentColor" />
    </svg>
  </div>
);


const sortProductsByCatNo = (list) => {
  return [...list].sort((a, b) => {
    const aCat = (a.specifications?.catalogueNumber || a.catalogueNumber || "").trim();
    const bCat = (b.specifications?.catalogueNumber || b.catalogueNumber || "").trim();
    return aCat.localeCompare(bCat, undefined, { numeric: true, sensitivity: "base" });
  });
};

export default function ProductsView() {
  const { t } = useTranslation();
  const { subCategory } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const { addToCart, cartItems } = useCart();
  const { addToCompare, compareItems, removeFromCompare } = useCompare();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const currentLetter = searchParams.get('letter') || 'All';
  const searchQueryParam = searchParams.get('q') || '';

  const [pageMeta, setPageMeta] = useState(null);
  const [isDescExpanded, setIsDescExpanded] = useState(false);



  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setProducts([]);
        setPageMeta(null);
        setCategoryFilter('All');
        const getCategoryType = (p) => {
          if (!p) return 'reference';

          const catSlug = (p.category?.slug || '').toLowerCase();
          const catName = (p.category?.categoryName || p.category?.category_name || '').toLowerCase();
          const catId = String(p.category_id || p.category?.categoryId || p.category?.category_id || '');
          const prodType = (p.productType || '').toLowerCase();

          const mainHeading = (p.mainProduct?.heading || '').toLowerCase();
          const mainLink = (p.mainProduct?.p_link || '').toLowerCase();
          const mainCatId = String(p.mainProduct?.category_id || p.mainProduct?.category?.categoryId || '');
          const mainCatSlug = (p.mainProduct?.category?.slug || '').toLowerCase();
          const mainCatName = (p.mainProduct?.category?.categoryName || '').toLowerCase();

          const name = (p.name || '').toLowerCase();
          const synonyms = (p.specifications?.synonyms || '').toLowerCase();
          const iupac = (p.specifications?.iupacName || '').toLowerCase();

          // 1. Check for Nitroso / Nitrosamine
          const isNitroso =
            catSlug.includes('nitroso') ||
            catName.includes('nitroso') ||
            catName.includes('nitrosamine') ||
            catId === '2' ||
            mainCatId === '2' ||
            mainCatSlug.includes('nitroso') ||
            mainCatName.includes('nitroso') ||
            prodType.includes('nitroso') ||
            prodType.includes('nitrosamine') ||
            mainHeading.includes('nitroso') ||
            mainLink.includes('nitroso') ||
            /nitroso|nitrosamine/i.test(name) ||
            /nitroso|nitrosamine/i.test(synonyms) ||
            /nitroso|nitrosamine/i.test(iupac);

          if (isNitroso) return 'nitroso';

          // 2. Check for Isotope / Deuterated / Labelled
          const isIsotope =
            catSlug.includes('isotope') ||
            catName.includes('isotope') ||
            catId === '4' ||
            mainCatId === '4' ||
            mainCatSlug.includes('isotope') ||
            mainCatName.includes('isotope') ||
            prodType.includes('isotope') ||
            prodType.includes('deuter') ||
            mainHeading.includes('isotope') ||
            mainLink.includes('isotope') ||
            /isotope|deuterated|labelled/i.test(name) ||
            /-d\d+|-13c\d*|-15n\d*/i.test(name) ||
            /\b(d\d+|13c\d*|15n\d*)\b/i.test(name) ||
            /isotope|deuterated/i.test(synonyms);

          if (isIsotope) return 'isotope';

          return 'reference';
        };

        let url;
        if (subCategory === 'search') {
          const trimmedQuery = (searchQueryParam || '').trim();
          if (!trimmedQuery) {
            setProducts([]);
            return;
          }
          url = `${API_BASE_URL}/products?search=${encodeURIComponent(trimmedQuery)}`;
          const res = await axios.get(url);
          if (res.data.success) {
            setProducts(sortProductsByCatNo(res.data.data.map(p => ({
              ...p,
              _categoryType: getCategoryType(p)
            }))));
            if (res.data.pagination) setPageMeta(res.data.pagination);
          } else {
            setProducts([]);
          }
        } else {
          const isDedicatedCategory = Boolean(getCategoryContent(subCategory)) &&
            (subCategory || '').toLowerCase() !== 'api-impurities-and-reference-standards';

          if (isDedicatedCategory) {
            // For dedicated categories, fetch from BOTH the category query and subproducts endpoint
            // to ensure every impurity created under this category (regardless of parent API) is loaded
            const [catRes, subProdRes] = await Promise.allSettled([
              axios.get(`${API_BASE_URL}/products?category=${encodeURIComponent(subCategory)}&limit=2000`),
              axios.get(`${API_BASE_URL}/products/${subCategory}/subproducts?limit=2000`)
            ]);

            const mergedMap = new Map();

            if (catRes.status === 'fulfilled' && catRes.value.data?.success && Array.isArray(catRes.value.data.data)) {
              catRes.value.data.data.forEach(p => {
                const id = String(p._id || p.id);
                mergedMap.set(id, { ...p, _categoryType: getCategoryType(p) });
              });
              if (catRes.value.data.pagination) {
                setPageMeta(catRes.value.data.pagination);
              }
            }

            if (subProdRes.status === 'fulfilled' && subProdRes.value.data?.success && Array.isArray(subProdRes.value.data.data)) {
              subProdRes.value.data.data.forEach(p => {
                const id = String(p._id || p.id);
                if (!mergedMap.has(id)) {
                  mergedMap.set(id, { ...p, _categoryType: getCategoryType(p) });
                }
              });
              if (subProdRes.value.data.pagination) {
                setPageMeta(prev => ({
                  ...prev,
                  ...subProdRes.value.data.pagination,
                  total: mergedMap.size,
                  count: mergedMap.size,
                }));
              }
            }

            const allProducts = Array.from(mergedMap.values());
            setProducts(sortProductsByCatNo(allProducts));
          } else {
            // Fetch main subproducts
            url = `${API_BASE_URL}/products/${subCategory}/subproducts`;
            const res = await axios.get(url);
            let allProducts = [];
            if (res.data.success) {
              // Tag each product with its type
              allProducts = res.data.data.map(p => ({
                ...p,
                _categoryType: getCategoryType(p)
              }));
              if (res.data.pagination) setPageMeta(res.data.pagination);
            }

            // Only fetch related nitroso & isotope products if this is API IMPURITIES & REFERENCE STANDARDS
            const fetchedCat = res.data?.pagination?.category || (allProducts.length > 0 ? allProducts[0].category : null);
            const fetchedCatSlug = (fetchedCat?.slug || '').toLowerCase();
            const fetchedCatName = (fetchedCat?.categoryName || '').toUpperCase();
            const fetchedCatId = String(fetchedCat?.categoryId || (allProducts.length > 0 ? allProducts[0].category_id : '') || '');

            const fetchedMainProd = res.data?.pagination?.mainProduct;
            const mainCatId = String(fetchedMainProd?.category_id || fetchedMainProd?.category?.categoryId || '');
            const mainCatSlug = (fetchedMainProd?.category?.slug || '').toLowerCase();

            const isCategoryApiImpurities = fetchedCatSlug === 'api-impurities-and-reference-standards' ||
              fetchedCatId === '1' ||
              fetchedCatName.includes('API IMPURITIES') ||
              mainCatId === '1' ||
              mainCatSlug === 'api-impurities-and-reference-standards';

            if (isCategoryApiImpurities) {
              // Also fetch related nitroso & isotope products by searching the API name
              const headingStr = fetchedMainProd?.heading || '';
              const rawApiName = headingStr || subCategory.replace(/[-_]+/g, ' ').trim();
              const searchKeyword = rawApiName.split(';')[0].split(',')[0].trim();

              try {
                const searchRes = await axios.get(`${API_BASE_URL}/products?search=${encodeURIComponent(searchKeyword)}&limit=1000`).catch(() => ({ data: { data: [] } }));

                const existingIds = new Set(allProducts.map(p => String(p._id)));

                if (searchRes.data?.data && Array.isArray(searchRes.data.data)) {
                  searchRes.data.data.forEach(p => {
                    const type = getCategoryType(p);
                    const pIdStr = String(p._id);

                    if (existingIds.has(pIdStr)) {
                      const existing = allProducts.find(item => String(item._id) === pIdStr);
                      if (existing && (type === 'nitroso' || type === 'isotope')) {
                        existing._categoryType = type;
                      }
                    } else if (type === 'nitroso' || type === 'isotope') {
                      const prodName = (p.name || '').toLowerCase();
                      const kw = searchKeyword.toLowerCase();
                      if (kw.length >= 3 && prodName.includes(kw)) {
                        existingIds.add(pIdStr);
                        allProducts.push({ ...p, _categoryType: type });
                      }
                    }
                  });
                }
              } catch (e) {
                console.error('Error fetching related products:', e);
              }
            }

            setProducts(sortProductsByCatNo(allProducts));
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        // Fallback: try fetching by category directly in case of custom routing
        try {
          const fallbackRes = await axios.get(`${API_BASE_URL}/products?category=${encodeURIComponent(subCategory)}`);
          if (fallbackRes.data?.success && fallbackRes.data?.data?.length > 0) {
            setProducts(sortProductsByCatNo(fallbackRes.data.data.map(p => ({
              ...p,
              _categoryType: getCategoryType(p)
            }))));
            if (fallbackRes.data.pagination) setPageMeta(fallbackRes.data.pagination);
            return;
          }
        } catch (fbErr) {
          console.error('Fallback fetch also failed:', fbErr);
        }
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [subCategory, searchQueryParam]);

  const handleLetterClick = (letter) => {
    if (subCategory !== 'search' && isApiImpurities) {
      if (letter === 'All') {
        navigate(`/product-categories-view/api-impurities-and-reference-standards`);
      } else {
        navigate(`/product-categories-view/api-impurities-and-reference-standards?letter=${letter}`);
      }
    } else {
      if (letter === 'All') {
        searchParams.delete('letter');
      } else {
        searchParams.set('letter', letter);
      }
      setSearchParams(searchParams);
    }
  };

  const productsMatchingOtherFilters = products.filter(product => {
    // Alphabet filter
    let letterMatch = true;
    if (currentLetter !== 'All') {
      if (currentLetter === '#') letterMatch = !/^[a-zA-Z]/.test(product.name);
      else letterMatch = product.name?.toUpperCase().startsWith(currentLetter);
    }

    // Availability filter
    let availabilityMatch = true;
    if (availabilityFilter !== 'All') {
      const prodAvail = (product.availability || 'In Stock').toLowerCase();
      if (availabilityFilter === 'In Stock') {
        availabilityMatch = prodAvail === 'in stock';
      } else if (availabilityFilter === 'Custom Synthesis') {
        availabilityMatch = prodAvail === 'custom synthesis' || (prodAvail !== 'in stock' && prodAvail !== 'under synthesis');
      } else if (availabilityFilter === 'Under Synthesis') {
        availabilityMatch = prodAvail === 'under synthesis';
      }
    }

    return letterMatch && availabilityMatch;
  });

  // Determine if current category is API IMPURITIES & REFERENCE STANDARDS
  const currentCategory = pageMeta?.category || (products.length > 0 ? products[0].category : null);
  const currentCatSlug = (currentCategory?.slug || '').toLowerCase();
  const currentCatName = (currentCategory?.categoryName || currentCategory?.category_name || '').toUpperCase();
  const currentCatId = String(currentCategory?.categoryId || currentCategory?.category_id || (products.length > 0 ? products[0].category_id : '') || '');

  const mainProdCatId = String(pageMeta?.mainProduct?.category_id || pageMeta?.mainProduct?.category?.categoryId || '');
  const mainProdCatSlug = (pageMeta?.mainProduct?.category?.slug || '').toLowerCase();

  const isApiImpurities = subCategory !== 'search' && (
    currentCatSlug === 'api-impurities-and-reference-standards' ||
    currentCatId === '1' ||
    currentCatName.includes('API IMPURITIES') ||
    mainProdCatId === '1' ||
    mainProdCatSlug === 'api-impurities-and-reference-standards'
  );

  const baseForCounts = isApiImpurities ? products : productsMatchingOtherFilters;

  const categoryCounts = {
    All: baseForCounts.length,
    reference: baseForCounts.filter(p => p._categoryType === 'reference' || !p._categoryType).length,
    nitroso: baseForCounts.filter(p => p._categoryType === 'nitroso').length,
    isotope: baseForCounts.filter(p => p._categoryType === 'isotope').length,
  };

  const filteredProducts = productsMatchingOtherFilters.filter(product => {
    // Category filter is only applicable for API IMPURITIES & REFERENCE STANDARDS
    if (isApiImpurities) {
      if (categoryFilter === 'nitroso') {
        return product._categoryType === 'nitroso';
      }
      if (categoryFilter === 'isotope') {
        return product._categoryType === 'isotope';
      }
      if (categoryFilter === 'reference') {
        return product._categoryType === 'reference' || !product._categoryType;
      }
      return true; // 'All'
    }
    return true;
  });

  let rawCategoryName = pageMeta?.category?.categoryName || (products.length > 0 ? products[0].category?.categoryName : null) || subCategory.replace(/-/g, ' ');
  const categoryName = rawCategoryName.replace('API IMPURITIES & REFERENCE STANDARDS', 'API Impurities & Reference Standards')
    .replace('API IMPURITIES AND REFERENCE STANDARDS', 'API Impurities and Reference Standards')
    .replace('API IMPURITIES', 'API Impurities');

  const displaySubCategory = subCategory === 'search' ? 'Search Results' : (pageMeta?.mainProduct?.heading || subCategory || 'D-Group - API-2');
  const displaySubCategoryStr = displaySubCategory.replace(/-/g, ' ');
  const displayCategoryName = subCategory === 'search' ? `"${searchQueryParam}"` : (categoryName || 'API Impurities and Reference Standards');
  const isRedundant = displaySubCategoryStr.toLowerCase() === displayCategoryName.toLowerCase();

  const categoryData = subCategory !== 'search'
    ? (getCategoryContent(subCategory, t) || (isRedundant ? getCategoryContent(displayCategoryName, t) : null))
    : null;

  const pageTitle = subCategory === 'search'
    ? t('productsView.searchResultsFor', { query: searchQueryParam })
    : (categoryData ? `${categoryData.title} | GLP Pharma Standards` : t('productsView.impuritiesStandards', { group: translateContent(t, displaySubCategoryStr), category: translateContent(t, displayCategoryName) }));

  const pageDescription = subCategory === 'search'
    ? t('productsView.searchResultsForPharmaceuticalImpurityStandardsMatching', { query: searchQueryParam })
    : (categoryData ? `${categoryData.subtitle}. ${categoryData.paragraphs[0]}` : t('productsView.buyHighPurityImpurityStandardsMetabolitesAnd', { group: translateContent(t, displaySubCategoryStr), category: translateContent(t, displayCategoryName) }));

  const renderFilterControls = (isFullWidth = false) => (
    <div
      className={`flex flex-col sm:flex-row sm:flex-wrap xl:flex-nowrap sm:items-center justify-between gap-3 sm:gap-4 ${isFullWidth ? 'w-full' : isApiImpurities ? 'mb-4 sm:mb-6' : 'mb-0'
        }`}
    >
      {/* Product Count Pill */}
      <div className="shrink-0 bg-[#F8FBFC] text-[#084553] px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl flex items-center gap-2 font-bold border border-[#EAF2F4] shadow-xs w-full sm:w-auto justify-center text-[12.5px] sm:text-[13px]">
        <FaFlask className="text-[14px] sm:text-[15px] text-[#1AA3B6]" />
        <span>
          {t(filteredProducts.length === 1 ? 'productsView.foundOne' : 'productsView.foundMany', { total: filteredProducts.length })}
        </span>
      </div>

      {/* Stock Status Filter Buttons: Mobile 2x2 Grid, Tablet/Desktop Flex Row */}
      <div className="grid grid-cols-2 gap-1.5 w-full sm:flex sm:flex-row sm:w-auto bg-[#F8FBFC] sm:bg-white rounded-xl p-1.5 sm:p-1 border border-gray-200 shadow-xs shrink-0">
        {[
          { type: 'All', icon: <FiBox size={14} /> },
          { type: 'In Stock', icon: <FiCheckCircle size={14} /> },
          { type: 'Custom Synthesis', icon: <FiTool size={14} /> },
          { type: 'Under Synthesis', icon: <FiClock size={14} /> },
        ].map(({ type, icon }) => {
          const isActive = availabilityFilter === type;
          return (
            <button
              key={type}
              onClick={() => setAvailabilityFilter(type)}
              className={`shrink-0 flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 text-[11.5px] sm:text-[12px] font-bold rounded-lg transition-all duration-200 cursor-pointer whitespace-nowrap ${isActive
                ? 'bg-[#1AA3B6] text-white shadow-sm'
                : 'text-[#12344D] hover:bg-white sm:hover:bg-[#084553]/10'
                }`}
            >
              <span className="shrink-0">{icon}</span>
              <span className="whitespace-nowrap">{translateContent(t, type)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fafbfc] font-sans pb-16 ">
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonical={subCategory === 'search' ? undefined : `/products-view/${subCategory}`}
      />

      {/* Alphabet Navigation */}
      <div className="max-w-[1600px] w-full mx-auto px-2 sm:px-4 lg:px-6 pt-2 sm:pt-6 pb-2 sm:pb-4 relative z-20">
        <div className="bg-white/90 backdrop-blur-xl rounded-[18px] sm:rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-2 sm:p-3.5 border border-white/60">
          <div className="flex flex-col gap-2">
            <div className="flex items-center">
              <div className="flex-1 flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto scrollbar-hide min-w-0 px-0.5 sm:px-2 py-0.5" style={{ WebkitOverflowScrolling: 'touch' }}>
                <button
                  onClick={() => handleLetterClick('All')}
                  className={`flex-shrink-0 flex items-center justify-center gap-1 px-3.5 sm:px-4 h-[36px] sm:h-[42px] rounded-xl sm:rounded-full text-[13px] sm:text-[14.5px] font-extrabold transition-all duration-300 backdrop-blur-md cursor-pointer ${currentLetter === 'All'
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

      {/* Hero & Filters Grid */}
      <div className={`w-full xl:w-[98%] 2xl:w-[100%] max-w-[1700px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-4 ${isApiImpurities
        ? 'pb-8 sm:pb-16 flex flex-col lg:flex-row gap-6 lg:gap-8 items-center mb-4 sm:mb-8'
        : 'pb-6 sm:pb-10 flex flex-col gap-5 sm:gap-6 items-start mb-4 sm:mb-6'
        }`}>

        {/* Hero Content (Full screen width for specialized categories, 2-column for API Impurities) */}
        <div className={`w-full ${isApiImpurities ? 'lg:w-[46%] xl:w-[48%]' : 'w-full'} flex flex-col items-start px-1 sm:px-2 lg:px-4 xl:px-8`}>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-[13px] sm:text-[15px] text-slate-700 font-medium mb-3 sm:mb-6 flex-wrap">
            <Link to="/" className="text-slate-600 hover:text-[#1AA3B6] transition-colors">{t('productsView.breadcrumbHome')}</Link>
            {!isRedundant && (
              <>
                <FiChevronRight className="text-slate-400 text-[13px] sm:text-[14px] mt-0.5" />
                <Link
                  to={isApiImpurities
                    ? `/product-categories-view/api-impurities-and-reference-standards`
                    : `/products-view/${pageMeta?.category?.slug || subCategory}`
                  }
                  className="text-slate-600 hover:text-[#1AA3B6] transition-colors"
                >
                  {translateContent(t, displayCategoryName)}
                </Link>
              </>
            )}
            <FiChevronRight className="text-slate-400 text-[13px] sm:text-[14px] mt-0.5" />
            <span className="text-[#1AA3B6] font-semibold">{translateContent(t, displaySubCategoryStr)}</span>
          </div>

          {/* Main Heading */}
          <div className="mb-3 sm:mb-4">
            <h1 className="block text-[#084553] text-xl sm:text-2xl md:text-3xl leading-[1.2] tracking-[-0.015em] font-extrabold">
              {categoryData?.title || translateContent(t, displaySubCategoryStr)}
            </h1>

            {!isRedundant && !categoryData && (
              <span className="block mt-1 sm:mt-1.5 text-[#12344D] text-sm sm:text-base font-bold">
                {translateContent(t, displayCategoryName)}
              </span>
            )}
          </div>

          {/* Description */}
          <div className={`text-slate-700 text-xs sm:text-[13.5px] ${isApiImpurities ? 'max-w-[580px]' : 'w-full max-w-none'} mb-5 sm:mb-6 leading-relaxed font-normal`}>
            {categoryData ? (
              <div>
                {!isDescExpanded ? (
                  <>
                    <p className="leading-relaxed text-slate-700">
                      {categoryData.paragraphs[0]}
                    </p>
                    {(categoryData.paragraphs.length > 1 || (Array.isArray(categoryData.sections) && categoryData.sections.length > 0) || Boolean(categoryData.closingText) || categoryData.specialSection) && (
                      <button
                        onClick={() => setIsDescExpanded(true)}
                        className="inline-flex items-center gap-1 text-[#0B7285] hover:text-[#084553] font-bold text-xs mt-2 transition-colors cursor-pointer"
                      >
                        <span>{t('productsView.seeMore')}</span>
                        <FiChevronRight className="transition-transform duration-200 rotate-90" />
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <div className="max-h-[260px] sm:max-h-[320px] overflow-y-auto pr-2 space-y-2.5 [scrollbar-width:thin] [scrollbar-color:#1AA3B6_#F1F5F9]">
                      {categoryData.paragraphs.map((para, idx) => (
                        <p key={idx} className="leading-relaxed text-slate-700">
                          {para}
                        </p>
                      ))}

                      {Array.isArray(categoryData.sections) && categoryData.sections.map((sec, sIdx) => (
                        <div key={sIdx} className="space-y-1.5 pt-1 text-slate-700">
                          {sec.heading && (
                            <h4 className="font-bold text-[#084553] text-[13px] sm:text-sm">
                              {sec.heading}
                            </h4>
                          )}
                          {Array.isArray(sec.paragraphs) && sec.paragraphs.map((sp, spIdx) => (
                            <p key={spIdx} className="leading-relaxed text-slate-700">{sp}</p>
                          ))}
                        </div>
                      ))}

                      {categoryData.closingText && (
                        <p className="leading-relaxed font-semibold text-[#084553] pt-1">
                          {categoryData.closingText}
                        </p>
                      )}

                      {categoryData.specialSection && (
                        <div className="space-y-2 pt-1 text-slate-700">
                          <h4 className="font-bold text-[#084553] text-[13px] sm:text-sm">
                            {categoryData.specialSection.heading}
                          </h4>
                          {categoryData.specialSection.paragraphs && categoryData.specialSection.paragraphs.map((sp, sIdx) => (
                            <p key={sIdx} className="leading-relaxed text-slate-700">{sp}</p>
                          ))}
                          {categoryData.specialSection.subheading && (
                            <h5 className="font-bold text-[#084553] text-xs sm:text-[13px] pt-1">
                              {categoryData.specialSection.subheading}
                            </h5>
                          )}
                          {categoryData.specialSection.points && (
                            <ul className="space-y-1 text-slate-700 list-disc list-inside">
                              {categoryData.specialSection.points.map((pt, ptIdx) => (
                                <li key={ptIdx}>{pt}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setIsDescExpanded(false)}
                      className="inline-flex items-center gap-1 text-[#0B7285] hover:text-[#084553] font-bold text-xs mt-2 transition-colors cursor-pointer"
                    >
                      <span>{t('productsView.seeLess')}</span>
                      <FiChevronRight className="transition-transform duration-200 -rotate-90" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              (() => {
                const fallbackParas = (localizedField(t, pageMeta?.mainProduct, 'content') ||
                  localizedField(t, pageMeta?.category, 'description') ||
                  t('productsView.exploreOurExtensiveRangeOfHighQuality', { title: categoryData?.title || translateContent(t, displaySubCategoryStr) })
                ).split(/\n+/).filter(Boolean);

                if (fallbackParas.length <= 1) {
                  return <p className="leading-relaxed text-slate-700">{fallbackParas[0]}</p>;
                }

                return !isDescExpanded ? (
                  <>
                    <p className="leading-relaxed text-slate-700">{fallbackParas[0]}</p>
                    <button
                      onClick={() => setIsDescExpanded(true)}
                      className="inline-flex items-center gap-1 text-[#0B7285] hover:text-[#084553] font-bold text-xs mt-2 transition-colors cursor-pointer"
                    >
                      <span>{t('productsView.seeMore')}</span>
                      <FiChevronRight className="transition-transform duration-200 rotate-90" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="max-h-[260px] sm:max-h-[320px] overflow-y-auto pr-2 space-y-2.5 [scrollbar-width:thin] [scrollbar-color:#1AA3B6_#F1F5F9]">
                      {fallbackParas.map((para, idx) => (
                        <p key={idx} className="leading-relaxed text-slate-700">{para}</p>
                      ))}
                    </div>
                    <button
                      onClick={() => setIsDescExpanded(false)}
                      className="inline-flex items-center gap-1 text-[#0B7285] hover:text-[#084553] font-bold text-xs mt-2 transition-colors cursor-pointer"
                    >
                      <span>{t('productsView.seeLess')}</span>
                      <FiChevronRight className="transition-transform duration-200 -rotate-90" />
                    </button>
                  </>
                );
              })()
            )}
          </div>

          {/* Bottom Bar: Features beside Filter Controls in ONE row (for all specialized categories) */}
          {!isApiImpurities ? (
            <div className="w-full  flex flex-col xl:flex-row xl:items-center justify-between gap-4 sm:gap-6">

              {/* Left Side: Quality Features */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 shrink-0">
                {/* Feature 1 */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-[30px] h-[30px] sm:w-[32px] sm:h-[32px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0 border border-[#D9E8EC]">
                    <FiShield size={16} className="stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-[13px] sm:text-[14px] font-bold text-[#12344D]">{t('productsView.reliableQualityTitle')}</h4>
                    <p className="text-[11.5px] sm:text-[12px] text-slate-700 font-medium mt-0.5">{t('productsView.reliableQualityDesc')}</p>
                  </div>
                </div>

                <div className="hidden sm:block w-px h-8 bg-[#EAF2F4]"></div>

                {/* Feature 2 */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-[30px] h-[30px] sm:w-[32px] sm:h-[32px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0 border border-[#D9E8EC]">
                    <FaFlask size={16} />
                  </div>
                  <div>
                    <h4 className="text-[13px] sm:text-[14px] font-bold text-[#12344D]">{t('productsView.analyticalExcellenceTitle')}</h4>
                    <p className="text-[11.5px] sm:text-[12px] text-slate-700 font-medium mt-0.5">{t('productsView.analyticalExcellenceDesc')}</p>
                  </div>
                </div>
              </div>

              {/* Right Side: Beside Features in the same row -> Count & Stock Filters */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                {/* Product Count Pill */}
                <div className="shrink-0 bg-[#F8FBFC] text-[#084553] px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl flex items-center gap-2 font-bold border border-[#EAF2F4] shadow-xs justify-center text-[12.5px] sm:text-[13px]">
                  <FaFlask className="text-[14px] sm:text-[15px] text-[#1AA3B6]" />
                  <span>
                    {t(filteredProducts.length === 1 ? 'productsView.foundOne' : 'productsView.foundMany', { total: filteredProducts.length })}
                  </span>
                </div>

                {/* Stock Status Filter Buttons: Mobile 2x2 Grid, Tablet/Desktop Flex Row */}
                <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-row bg-[#F8FBFC] sm:bg-white rounded-xl p-1.5 sm:p-1 border border-gray-200 shadow-xs shrink-0">
                  {[
                    { type: 'All', icon: <FiBox size={14} /> },
                    { type: 'In Stock', icon: <FiCheckCircle size={14} /> },
                    { type: 'Custom Synthesis', icon: <FiTool size={14} /> },
                    { type: 'Under Synthesis', icon: <FiClock size={14} /> },
                  ].map(({ type, icon }) => {
                    const isActive = availabilityFilter === type;
                    return (
                      <button
                        key={type}
                        onClick={() => setAvailabilityFilter(type)}
                        className={`shrink-0 flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 text-[11.5px] sm:text-[12px] font-bold rounded-lg transition-all duration-200 cursor-pointer whitespace-nowrap ${isActive
                          ? 'bg-[#1AA3B6] text-white shadow-sm'
                          : 'text-[#12344D] hover:bg-white sm:hover:bg-[#084553]/10'
                          }`}
                      >
                        <span className="shrink-0">{icon}</span>
                        <span className="whitespace-nowrap">{translateContent(t, type)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          ) : (
            /* For isApiImpurities: Standard features row */
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 w-full pb-1 lg:pb-0">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-[30px] h-[30px] sm:w-[32px] sm:h-[32px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0 border border-[#D9E8EC]">
                  <FiShield size={16} className="stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-[13px] sm:text-[14px] font-bold text-[#12344D]">{t('productsView.reliableQualityTitle')}</h4>
                  <p className="text-[11.5px] sm:text-[12px] text-slate-700 font-medium mt-0.5">{t('productsView.reliableQualityDesc')}</p>
                </div>
              </div>

              <div className="hidden sm:block w-px h-8 bg-[#EAF2F4]"></div>

              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-[30px] h-[30px] sm:w-[32px] sm:h-[32px] rounded-full bg-[#084553] flex items-center justify-center text-white shrink-0 border border-[#D9E8EC]">
                  <FaFlask size={16} />
                </div>
                <div>
                  <h4 className="text-[13px] sm:text-[14px] font-bold text-[#12344D]">{t('productsView.analyticalExcellenceTitle')}</h4>
                  <p className="text-[11.5px] sm:text-[12px] text-slate-700 font-medium mt-0.5">{t('productsView.analyticalExcellenceDesc')}</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Filters (Only for API Impurities & Reference Standards) */}
        {isApiImpurities && (
          <div className="w-full lg:w-[54%] xl:w-[52%]">
            <div className="bg-white rounded-[20px] sm:rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-gray-100 p-3.5 sm:p-5 md:p-6">
              {renderFilterControls(false)}

              {/* Category Filters List */}
              <div className="flex flex-col gap-2.5 sm:gap-3">
                {[
                  { key: 'reference', label: 'Pharmaceutical Reference Standards', icon: <FaFlask size={17} />, count: categoryCounts.reference },
                  { key: 'nitroso', label: 'Possible Nitroso Standards', icon: <TbTestPipe size={17} />, count: categoryCounts.nitroso },
                  { key: 'isotope', label: 'Stable Isotopes', icon: <TbAtom size={17} />, count: categoryCounts.isotope },
                ].map((filter) => {
                  const isActive = categoryFilter === filter.key || (filter.key === 'reference' && categoryFilter === 'All');
                  return (
                    <button
                      key={filter.key}
                      onClick={() => {
                        if (categoryFilter === filter.key) {
                          setCategoryFilter('All');
                        } else {
                          setCategoryFilter(filter.key);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 rounded-[14px] sm:rounded-[16px] transition-all duration-300 border-2 cursor-pointer ${isActive
                        ? 'bg-white border-[#084553] shadow-sm'
                        : 'bg-white border-gray-100 hover:border-gray-200'
                        }`}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 pr-2">
                        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 ${isActive ? 'bg-[#084553]/10 text-[#084553]' : 'bg-slate-50 text-[#084553]'}`}>
                          {filter.icon}
                        </div>
                        <span className={`text-[12px] sm:text-[14px] font-extrabold text-left truncate sm:whitespace-normal ${isActive ? 'text-[#084553]' : 'text-slate-600'}`}>
                          {translateContent(t, filter.label)}
                        </span>
                      </div>
                      <span className={`shrink-0 text-[11px] sm:text-[12.5px] font-black px-2.5 sm:px-3.5 py-1 rounded-full ${isActive ? 'bg-[#084553] text-white' : 'bg-slate-100 text-slate-500'}`}>
                        {filter.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="w-full xl:w-[98%] 2xl:w-[96%] max-w-[1700px] mx-auto px-3 sm:px-4 lg:px-6">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-4 border-[#EAF2F4] border-t-[#0B7285] rounded-full animate-spin"></div>
            <span className="mt-3 text-body font-medium text-sm">{t('products.loadingProd')}</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          products.length === 0 ? (
            <div className="py-14 sm:py-18 px-6 sm:px-10 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-[#EAF2F4] shadow-sm max-w-2xl mx-auto my-4">
              <div className="w-16 h-16 rounded-2xl bg-[#E8F7F9] text-[#1AA3B6] flex items-center justify-center mb-4 shadow-xs border border-[#D0F0F5]">
                <FiBox className="text-3xl" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1AA3B6]/10 text-[#0B7285] text-xs font-bold uppercase tracking-wider mb-3">
                <span className="w-2 h-2 rounded-full bg-[#1AA3B6] animate-pulse"></span>
                {t('productsView.workingOnThisProductsCategory')}
              </span>
              <h3 className="font-extrabold text-[#084553] text-2xl sm:text-3xl mb-2 tracking-tight">
                {t('products.noProdFound')}
              </h3>
              <p className="text-slate-700 text-sm sm:text-[15px] max-w-lg mb-6 leading-relaxed">
                {t('productsView.ourScientificTeamIsActivelyCataloguingAnd')}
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
            <div className="py-16 sm:py-20 px-6 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-[#EAF2F4] shadow-sm max-w-xl mx-auto my-8">
              <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                <FiAlertCircle className="text-3xl" />
              </div>
              <h3 className="font-bold text-[#084553] mb-1.5 text-xl">{t('productsView.noProductsMatched')}</h3>
              <p className="text-slate-600 text-sm max-w-md mb-5 leading-relaxed">
                {t('productsView.weCouldnTFindAnyProductsMatching')}
              </p>
              <button
                onClick={() => {
                  searchParams.delete('letter');
                  setSearchParams(searchParams);
                  setAvailabilityFilter('All');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#084553] hover:bg-[#0B7285] text-white text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer"
              >
                {t('productsView.resetFilters')}
              </button>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {filteredProducts.map((product, idx) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="w-full flex flex-col bg-white rounded-[20px] border border-[#EAF2F4] shadow-sm p-4 hover:shadow-[0_4px_20px_rgb(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-2">
                  {(() => {
                    const avail = (product.availability || 'In Stock').toLowerCase();
                    const isStock = avail === 'in stock';
                    const isUnder = avail === 'under synthesis';
                    const badgeClass = isStock
                      ? 'bg-[#1AA3B6] text-white'
                      : isUnder
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-orange-50 text-orange-600 border border-orange-100';
                    const dotClass = isStock
                      ? 'bg-white animate-pulse'
                      : isUnder
                        ? 'bg-amber-500 animate-pulse'
                        : 'bg-orange-500';

                    return (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border-0 tracking-wide shadow-sm flex items-center gap-1.5 ${badgeClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`}></span>
                          {translateContent(t, product.availability || 'In Stock')}
                        </span>
                        {product._categoryType === 'isotope' && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 border border-cyan-200 tracking-wide shadow-2xs flex items-center gap-1">
                            <TbAtom size={11} className="text-cyan-600" />
                            {t('productsView.isotope')}
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {/* Wishlist */}
                    <div className="relative flex items-center justify-center group/wishlist">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWishlist(product);
                        }}
                        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md cursor-pointer ${isInWishlist(product._id)
                          ? 'bg-rose-50 text-rose-500 border border-rose-200 shadow-sm'
                          : 'bg-[#E8F4F6] text-[#0B7285] border border-transparent hover:bg-rose-50 hover:text-rose-500'
                          }`}
                        title={isInWishlist(product._id) ? t('wishlist.removeFromWishlist') : t('common.addToWishlist')}
                      >
                        <FiHeart size={15} className={isInWishlist(product._id) ? "fill-rose-500" : ""} />
                      </button>
                      <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[#0f2333] text-white text-[10px] sm:text-[10.5px] font-semibold py-1.5 px-2.5 rounded-md opacity-0 group-hover/wishlist:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-50 shadow-md leading-none">
                        {isInWishlist(product._id) ? t('wishlist.inWishlist') : t('common.addToWishlist')}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0f2333] rotate-45"></div>
                      </span>
                    </div>

                    {/* Share */}
                    <ProductShareButton product={product} className="flex items-center justify-center" />

                    {/* WhatsApp */}
                    <div className="relative flex items-center justify-center group/whatsapp">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const url = `${window.location.origin}/products/${product.slug}`;
                          const text = t('productDetails.glpPharmaProductDetailsProductCatNo', { name: product.name?.split(';')[0] || 'N/A', catalogue: product.specifications?.catalogueNumber || product.catalogueNumber || 'N/A', cas: product.specifications?.casNumber || product.casNumber || 'N/A', formula: product.specifications?.molecularFormula || product.molecularFormula || 'N/A', weight: product.specifications?.molecularWeight || product.molecularWeight || 'N/A', category: translateContent(t, (product.category?.categoryName || product.category || 'N/A').replace('API IMPURITIES & REFERENCE STANDARDS', 'API Impurities & Reference Standards')), family: product.mainProduct?.heading || product.mainProduct?.name || 'N/A', availability: translateContent(t, product.availability || 'In Stock'), url });
                          window.open(`https://wa.me/917093019389?text=${encodeURIComponent(text)}`, '_blank');
                        }}
                        className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg border border-transparent transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white cursor-pointer"
                      >
                        <FaWhatsapp size={15} />
                      </button>
                      <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[#0f2333] text-white text-[10px] sm:text-[10.5px] font-semibold py-1.5 px-2.5 rounded-md opacity-0 group-hover/whatsapp:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-50 shadow-md leading-none">
                        {t('productDetails.whatsAppEnquiry')}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0f2333] rotate-45"></div>
                      </span>
                    </div>

                    {/* Compare */}
                    <div className="relative flex items-center justify-center group/compare">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (compareItems.some(item => item._id === product._id)) {
                            removeFromCompare(product._id);
                          } else {
                            addToCompare(product);
                          }
                        }}
                        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg border border-transparent transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md cursor-pointer ${compareItems.some(item => item._id === product._id) ? 'bg-[#1AA3B6] text-white shadow-sm' : 'bg-[#E8F4F6] text-[#0B7285] hover:bg-[#1AA3B6] hover:text-white'}`}
                      >
                        <LuPanelRightDashed size={15} />
                      </button>
                      <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[#0f2333] text-white text-[10.5px] font-semibold py-1.5 px-2.5 rounded-md opacity-0 group-hover/compare:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-50 shadow-md leading-none">
                        {compareItems.some(item => item._id === product._id) ? t('productDetails.removeFromCompare2') : t('productDetails.addToCompare2')}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0f2333] rotate-45"></div>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative w-full aspect-square max-h-[250px] mx-auto flex items-center justify-center group/img">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain mix-blend-multiply drop-shadow-sm group-hover/img:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50/80 rounded-xl border border-dashed border-slate-200 text-slate-300 p-4">
                      <FaFlask size={36} className="text-slate-300 mb-1" />
                      <span className="text-[11px] font-semibold text-slate-400">{t('productsView.structureNotAvailable')}</span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <div className="text-center mb-1 select-text cursor-text">
                  <h3 className="font-bold text-[#0B7285] text-[15px] leading-snug min-h-[40px] flex items-center justify-center line-clamp-2 hover:text-heading select-text cursor-text">
                    {product.name?.split(';')[0]}
                  </h3>
                </div>

                {/* Details Table */}
                <div className="border border-[#EAF2F4] rounded-[12px] overflow-hidden mb-2 select-text cursor-text">
                  {/* row 0 */}
                  <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FiTag className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productsView.catNo')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{product.specifications?.catalogueNumber || product.catalogueNumber || 'N/A'}</span>
                  </div>
                  {/* row 1 */}
                  <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FaFlask className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productsView.casNumber')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{product.specifications?.casNumber || product.casNumber || 'N/A'}</span>
                  </div>
                  {/* row 2 */}
                  <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FiTag className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productsView.molFormula')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left uppercase w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{product.specifications?.molecularFormula || product.molecularFormula || 'N/A'}</span>
                  </div>
                  {/* row 3 */}
                  <div className="flex items-center p-1.5 text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FaBalanceScale className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productsView.molWeight')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{product.specifications?.molecularWeight || product.molecularWeight || 'N/A'}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2.5 mt-auto">
                  <Link
                    to={`/products/${product.slug}`}
                    className="flex-1 flex items-center justify-center gap-1.5 border border-[#0B7285] text-[#0B7285] font-bold py-2 rounded-[10px] hover:bg-[#F8FBFC] transition-colors text-[14px]"
                  >
                    <FiInfo className="text-sm" />
                    {t('products.moreInfo')}
                  </Link>
                  <button
                    onClick={() => addToCart(product)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-[#0B7285] text-white font-bold py-2 rounded-[10px] hover:bg-[#0B7285] transition-colors text-[14px]"
                  >
                    {cartItems.some(item => item.id === product._id) ? (
                      <>
                        <FiCheck className="text-sm" />
                        {t('wishlist.addedToRfq')}
                      </>
                    ) : (
                      <>
                        <FiShoppingCart className="text-sm" />
                        {t('compare.addToRfq')}
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Custom Synthesis / RFQ Quick Enquiry Banner */}
        <Link
          to="/quick-enquiry"
          className="mt-10 mb-4 block group cursor-pointer"
        >
          <div className="bg-gradient-to-r from-[#F0F9FA] via-[#F8FBFC] to-white border border-[#D0E7EC] rounded-2xl p-2 sm:p-3 transition-all duration-300 shadow-2xs hover:shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#084553] text-[#5CE1E6] flex items-center justify-center shrink-0 transition-colors duration-300">
                <FaFlask className="text-md" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#084553] text-sm sm:text-base transition-colors flex items-center gap-1.5">
                  {t('common.rfqCalloutTitle')}
                </h3>
                <p className="text-slate-600 text-xs sm:text-[13.5px] mt-0.5 leading-relaxed">
                  {t('common.rfqCalloutDesc')}
                </p>
              </div>
            </div>
            <div className="shrink-0 w-full md:w-auto">
              <span className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B7285] group-hover:bg-[#1AA3B6] text-white font-bold text-xs sm:text-sm transition-colors shadow-xs">
                <FiMail size={15} />
                {t('common.submitRfqBtn')}
              </span>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
