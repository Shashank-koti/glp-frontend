import { translateContent } from '../../i18n/content';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { FiMenu, FiX, FiChevronDown, FiSearch, FiGlobe, FiLoader, FiPhone, FiMail, FiUser, FiShoppingCart, FiHeart } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { LuFlaskConical, LuShare2, LuAtom, LuHexagon, LuNetwork, LuDna, LuTestTubeDiagonal, LuLeaf, LuChevronRight, LuBriefcase, LuPhone, LuInfo, LuSettings, LuZap, LuMicroscope, LuSprout, LuPanelRightDashed, LuBeaker } from 'react-icons/lu';
import navImg from "/navImg.png";
import axios from 'axios';
import { API_BASE_URL } from '../../api/apiClient';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useCompare } from '../../context/CompareContext';
import { useWishlist } from '../../context/WishlistContext';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileContactOpen, setMobileContactOpen] = useState(false);
  const [mobileLangOpen, setMobileLangOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const currentLang = i18n.language || 'en';
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [apiResults, setApiResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const searchRef = useRef(null);
  const mainApisCacheRef = useRef(null);
  const languageArea = useRef(null);
  const languageButton = useRef(null);
  const mobileLanguageButton = useRef(null);
  const mobileSearchRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { cartItems } = useCart();
  const { user, logout } = useAuth();
  const { compareItems } = useCompare();
  const { wishlistCount } = useWishlist();

  const pathname = location.pathname;
  const isHomePage = pathname === '/';
  const isActivePath = (path) => pathname === path || pathname.startsWith(`${path}/`);
  const isProductsActive =
    pathname.startsWith('/products') ||
    pathname.startsWith('/products-view') ||
    pathname.startsWith('/product-categories-view');
  const isContactActive = isActivePath('/careers') || isActivePath('/contact');

  const categories = [
    { _id: '1', categoryName: 'API IMPURITIES & REFERENCE STANDARDS', slug: 'api-impurities-and-reference-standards', icon: LuFlaskConical },
    { _id: '2', categoryName: 'NITROSO IMPURITIES', slug: 'nitroso-impurities', icon: LuHexagon },
    { _id: '3', categoryName: 'PEPTIDES', slug: 'peptides', icon: LuNetwork },
    { _id: '4', categoryName: 'ISOTOPE LABELLED COMPOUNDS', slug: 'isotope-labelled-compounds', icon: LuDna },
    { _id: '5', categoryName: 'METABOLITES', slug: 'metabolites', icon: LuBeaker },
    { _id: '6', categoryName: 'CRO MOLECULES', slug: 'cro-molecules', icon: LuMicroscope },
    { _id: '7', categoryName: 'PHYTOCHEMICALS', slug: 'phyto-chemicals', icon: LuSprout },
    { _id: '8', categoryName: 'INTERMEDIATES', slug: 'intermediates', icon: LuShare2 },
    { _id: '9', categoryName: 'CATALYSTS', slug: 'catalysts', icon: LuAtom },
    { _id: '10', categoryName: 'FINE CHEMICALS', slug: 'fine-chemicals', icon: LuTestTubeDiagonal },
    { _id: '11', categoryName: 'AGRO CHEMICALS', slug: 'agro-chemicals', icon: LuLeaf },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!languageArea.current?.contains(event.target)) setLangOpen(false);
      const inDesktopSearch = searchRef.current && searchRef.current.contains(event.target);
      const inMobileSearch = mobileSearchRef.current && mobileSearchRef.current.contains(event.target);
      if (!inDesktopSearch && !inMobileSearch) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      setApiResults([]);
      setShowSearchDropdown(false);
      return;
    }

    let cancelled = false;
    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      setShowSearchDropdown(true);
      try {
        const loadMainApis = async () => {
          if (Array.isArray(mainApisCacheRef.current)) return mainApisCacheRef.current;
          try {
            const catRes = await axios.get(`${API_BASE_URL}/categories/api-impurities-and-reference-standards/products`);
            if (catRes.data?.success && Array.isArray(catRes.data.data)) {
              mainApisCacheRef.current = catRes.data.data;
              return catRes.data.data;
            }
          } catch (_) {}
          return [];
        };

        const [prodRes, cachedApis] = await Promise.all([
          axios.get(`${API_BASE_URL}/products?search=${encodeURIComponent(trimmed)}&limit=500`),
          loadMainApis(),
        ]);

        if (cancelled) return;

        const matchedProducts = prodRes.data?.success && Array.isArray(prodRes.data.data)
          ? prodRes.data.data
          : [];
        setSearchResults(matchedProducts);

        const qLower = trimmed.toLowerCase();
        const apiMap = new Map();
        const addMatchingApi = (apiObj) => {
          const heading = (apiObj?.heading || apiObj?.name || '').trim();
          const pLink = (apiObj?.p_link || apiObj?.slug || heading).trim();
          if (!heading || !pLink) return;
          if (!heading.toLowerCase().includes(qLower) && !pLink.toLowerCase().includes(qLower)) return;
          const key = heading.toLowerCase();
          if (!apiMap.has(key)) {
            apiMap.set(key, { _id: apiObj._id || pLink, heading, p_link: pLink, category: apiObj.category });
          }
        };

        cachedApis.forEach(addMatchingApi);
        matchedProducts.forEach((p) => {
          if (p?.mainProduct && typeof p.mainProduct === 'object') {
            addMatchingApi(p.mainProduct);
          }
        });

        const sortedApis = Array.from(apiMap.values()).sort((a, b) => {
          const aStarts = a.heading.toLowerCase().startsWith(qLower);
          const bStarts = b.heading.toLowerCase().startsWith(qLower);
          if (aStarts !== bStarts) return aStarts ? -1 : 1;
          return a.heading.localeCompare(b.heading);
        });
        setApiResults(sortedApis);
      } catch (err) {
        console.error("Search error", err);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(delayDebounceFn);
    };
  }, [searchQuery]);

  const renderSearchDropdownBody = (isMobile = false) => {
    if (isSearching) {
      return <div className="p-4 text-center text-body text-sm">{t('navbar.searching')}</div>;
    }

    if (apiResults.length === 0 && searchResults.length === 0) {
      return <div className="p-4 text-center text-body text-sm">{t('navbar.noMatches', { query: searchQuery })}</div>;
    }

    const closeDropdown = () => {
      setShowSearchDropdown(false);
      setSearchQuery('');
      if (isMobile) setMobileSearchOpen(false);
    };

    return (
      <div className={`flex flex-col overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#1AA3B6_#F1F5F9] ${isMobile ? 'max-h-[320px]' : 'max-h-[400px]'}`}>
        {apiResults.length > 0 && (
          <div className="flex flex-col">
            <div className="sticky top-0 z-10 px-4 py-2 bg-[#E8F4F6] border-b border-[#D9E8EC] font-bold text-[#0B7285] uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>{t('navbar.apisFound', 'APIs Found')}</span>
              <span className="text-[10px] font-extrabold bg-white/80 px-1.5 py-0.5 rounded-full text-[#084553]">
                {apiResults.length}
              </span>
            </div>
            {apiResults.map((api) => (
              <Link
                key={`api-${api._id}-${api.p_link}`}
                to={`/products-view/${encodeURIComponent(api.p_link)}`}
                onClick={closeDropdown}
                className="px-4 py-2.5 hover:bg-primary/5 border-b border-slate-100 flex items-center justify-between gap-2 transition-colors group"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-heading group-hover:text-primary transition-colors text-sm truncate">
                    {translateContent(t, api.heading)}
                  </span>
                  <span className="text-[11px] text-[#0B7285] font-medium">
                    {t('navbar.mainApi', 'Main API')}
                    {api.category?.categoryName ? ` • ${translateContent(t, api.category.categoryName)}` : ''}
                  </span>
                </div>
                <LuChevronRight className="text-[#1AA3B6] shrink-0" size={14} />
              </Link>
            ))}
          </div>
        )}

        {searchResults.length > 0 && (
          <div className="flex flex-col">
            <div className="sticky top-0 z-10 px-4 py-2 bg-background border-b border-[#EAF2F4] font-bold text-slate-500 uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>{t('navbar.productsFound')}</span>
              <span className="text-[10px] font-extrabold bg-white px-1.5 py-0.5 rounded-full text-slate-700 border border-slate-200">
                {searchResults.length}
              </span>
            </div>
            {searchResults.map((prod) => {
              const cas = prod.specifications?.casNumber || prod.casNumber;
              const catNo = prod.specifications?.catalogueNumber || prod.catalogueNumber;
              return (
                <Link
                  key={prod._id}
                  to={`/products/${prod.slug}`}
                  onClick={closeDropdown}
                  className="px-4 py-2.5 hover:bg-primary/5 border-b border-slate-50 last:border-none flex flex-col transition-colors group"
                >
                  <span className="font-semibold text-heading group-hover:text-primary transition-colors text-sm">
                    {prod.name}
                  </span>
                  <span className="text-body text-xs">
                    {catNo || cas
                      ? `${catNo ? `CAT: ${catNo}` : ''}${catNo && cas ? ' • ' : ''}${cas ? `CAS: ${cas}` : ''}`
                      : translateContent(t, prod.category?.categoryName || t('cart.product'))}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchQuery(trimmed);
    if (trimmed) {
      setShowSearchDropdown(false);
      setMobileSearchOpen(false);
      navigate(`/products-view/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'zh', name: '中文' },
    { code: 'de', name: 'Deutsch' },
    { code: 'fr', name: 'Français' },
    { code: 'ar', name: 'العربية' },
    { code: 'pt', name: 'Português' },
    { code: 'ko', name: '한국어' },
    { code: 'it', name: 'Italiano' },
    { code: 'tr', name: 'Türkçe' }
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 transition-all duration-500 bg-slate-50 shadow-md border-b border-border ">

      {/* Top Bar - Visible on all screens */}
      <div className="w-full relative z-50 transition-all duration-500 border-b bg-[#0B7285] border-border/60 text-black">
        <div className="w-full mx-auto px-2.5 sm:px-6 lg:px-4 xl:px-6">
          <div className="flex justify-between items-center h-[40px] lg:h-[50px] text-[12px] lg:text-[13px] font-lg antialiased tracking-wide">
            {/* Left Side: Contact Info */}
            <div className="hidden lg:flex items-center gap-6">
              <a href="tel:+919866074638" className="flex items-center gap-2 transition-colors group hover:text-primary/80">
                <FiPhone size={15} className="transition-colors text-white" />
                <span className='text-white'>+91 9866074638</span>
              </a>
              <a href="mailto:info@glppharmastandards.com" className="flex items-center gap-2 transition-colors group hover:text-primary/80">
                <FiMail size={15} className="transition-colors text-white" />
                <span className='text-white'>info@glppharmastandards.com</span>
              </a>
            </div>



            {/* Right Side: Auth Links, Cart, & Language */}
            <div className="flex items-center justify-between w-full lg:w-auto lg:justify-end gap-2 sm:gap-3 lg:gap-4">
              <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-1 sm:gap-1.5 transition-colors group text-white cursor-pointer">
                      <FiUser size={15} className="transition-colors text-white" />
                      <span>{user.clientName || t('navbar.profile')}</span>
                    </div>
                    <div className="w-px h-3.5 bg-slate-300"></div>
                    <button onClick={logout} className="transition-colors text-white cursor-pointer">
                      {t('navbar.logout')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="flex items-center gap-1 sm:gap-1.5 transition-colors group hover:text-primary">
                      <FiUser size={15} className="transition-colors text-white" />
                      <span className='text-white'>{t('navbar.login') || 'Login'}</span>
                    </Link>
                    <div className="w-px h-3.5 bg-slate-300"></div>
                    <Link to="/register" className="transition-colors hover:text-primary">
                      <span className='text-white'>{t('navbar.register') || 'Register'}</span>
                    </Link>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
                <div className="w-px h-3.5 bg-slate-300"></div>

                {/* Top Bar Compare */}
                <Link
                  to="/compare"
                  className="relative flex items-center gap-1 transition-colors group hover:text-primary text-heading"
                >
                  <LuPanelRightDashed size={15} className="transition-colors text-white" />
                  <span className="hidden sm:inline text-white">{t('navbar.compare') || 'Compare'}</span>
                  <span className="absolute -top-1.5 -right-2 w-3 h-3 text-[9px] flex items-center justify-center font-bold rounded-full bg-white text-primary">{compareItems?.length || 0}</span>
                </Link>

                <div className="w-px h-3.5 bg-slate-300"></div>

                {/* Top Bar Wishlist */}
                <Link
                  to="/wishlist"
                  className="relative flex items-center gap-1 transition-colors group hover:text-primary text-heading"
                >
                  <FiHeart size={15} className="transition-colors text-white" />
                  <span className="hidden sm:inline text-white">{t('navbar.wishlist') || 'Wishlist'}</span>
                  <span className="absolute -top-1.5 -right-2 w-3 h-3 text-[9px] flex items-center justify-center font-bold rounded-full bg-white text-primary">{wishlistCount || 0}</span>
                </Link>

                <div className="w-px h-3.5 bg-slate-300"></div>

                {/* Top Bar Cart */}
                <Link
                  to="/cart"
                  className="relative flex items-center gap-1 transition-colors group hover:text-primary text-heading"
                >
                  <FiShoppingCart size={15} className="transition-colors text-white" />
                  <span className="hidden sm:inline text-white">{t('navbar.cart') || 'Cart'}</span>
                  <span className="absolute -top-1.5 -right-2 w-3 h-3 text-[9px] flex items-center justify-center font-bold rounded-full bg-white text-primary">{cartItems?.length || 0}</span>
                </Link>

                <div className="w-px h-3.5 bg-slate-300"></div>

                {/* Language Select (Top Bar) */}
                <div className="relative" ref={languageArea}
                  onPointerEnter={event => { if (event.pointerType === 'mouse') setLangOpen(true); }}
                  onPointerLeave={event => { if (event.pointerType === 'mouse') setLangOpen(false); }}
                  onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setLangOpen(false); }}
                  onKeyDown={event => {
                    if (event.key === 'Escape') {
                      languageButton.current.focus();
                      setLangOpen(false);
                    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
                      event.preventDefault();
                      setLangOpen(true);
                      const key = event.key;
                      requestAnimationFrame(() => {
                        const options = [...(languageArea.current?.querySelectorAll('[data-language-option]') || [])];
                        const index = options.indexOf(document.activeElement);
                        const next = key === 'Home' ? 0 : key === 'End' || (key === 'ArrowUp' && index < 0)
                          ? options.length - 1 : (index + (key === 'ArrowUp' ? -1 : 1) + options.length) % options.length;
                        options[next]?.focus();
                      });
                    }
                  }}
                >
                  <button
                    ref={languageButton}
                    aria-label={t('navbar.language')}
                    aria-controls="header-language-options"
                    aria-expanded={langOpen}
                    onFocus={event => { if (event.target.matches(':focus-visible')) setLangOpen(true); }}
                    onPointerDown={event => { if (event.pointerType !== 'mouse') setLangOpen(open => !open); }}
                    onKeyDown={event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setLangOpen(true);
                      }
                    }}
                    className="relative flex items-center gap-1 transition-colors group hover:text-primary"
                  >
                    <FiGlobe size={15} className="transition-colors text-white" />
                    <span className="uppercase text-white">{currentLang}</span>
                    <FiChevronDown size={14} className={`transition-transform duration-300 text-white ${langOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {langOpen && (
                      <div id="header-language-options" className="absolute right-0 top-full w-32 pt-2 z-50">
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="w-32 max-h-[75dvh] overflow-y-auto bg-white/95 backdrop-blur-xl rounded-xl shadow-xl border border-border p-1.5 text-heading"
                        >
                          {languages.map((lang) => (
                            <button
                              key={lang.code}
                              data-language-option
                              lang={lang.code}
                              aria-pressed={currentLang === lang.code}
                              onClick={() => {
                                i18n.changeLanguage(lang.code);
                                languageButton.current.focus();
                                setLangOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-[12.5px] rounded-lg transition-all duration-300 flex items-center justify-between group ${currentLang === lang.code
                                ? 'text-white bg-[#084553] font-semibold'
                                : 'hover:bg-background hover:text-primary'
                                }`}
                            >
                              {lang.name}
                              {currentLang === lang.code && <div className="w-1 h-1 rounded-full bg-primary"></div>}
                            </button>
                          ))}
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="relative z-40 transition-all duration-500 ">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-4 xl:px-6">
          <div className="flex justify-between items-center gap-2 md:gap-4 lg:gap-4 xl:gap-8">
            {/* Left Side: Logo */}
            <Link to="/" className="flex items-center shrink-0 cursor-pointer relative z-10 w-[200px] sm:w-auto lg:w-[220px] xl:w-[320px]">
              <img
                src={navImg}
                alt={t('footer.glpPharmaLogo')}
                className="h-16 sm:h-20 md:h-[70px] lg:h-[75px] xl:h-[80px] object-contain object-left scale-[1.1] lg:scale-[1.1] xl:scale-[1.2] origin-left transition-transform duration-300"
              />
            </Link>

            {/* Center: Search Bar */}
            <div className="hidden lg:flex flex-1 justify-end lg:pr-6 xl:pr-8 z-[60] shrink" ref={searchRef}>
              <div className="relative w-full lg:max-w-[350px] xl:max-w-[420px] 2xl:max-w-[500px] -mr-4 xl:-mr-12">
                <form onSubmit={handleSearchSubmit} className="relative w-full">
                  <input
                    type="text"
                    placeholder=""
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value.trimStart())}
                    onFocus={() => {
                      setIsInputFocused(true);
                      if (searchQuery.trim()) setShowSearchDropdown(true);
                    }}
                    onBlur={() => setIsInputFocused(false)}
                    className="pl-4 pr-12 py-[13.5px]  w-full border border-[#D9E8EC] rounded-full text-[13px] transition-all duration-300 focus:outline-none focus:border-[#1AA3B6] outline-[1.5px] outline-[#1AA3B6] shadow-sm bg-white text-body"
                  />
                  {!searchQuery && !isInputFocused && (
                    <div className="absolute inset-y-0 left-4 right-12 flex items-center pointer-events-none overflow-hidden" style={{ WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)', maskImage: 'linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)' }}>
                      <div className="w-full flex items-center h-full relative">
                        <span className="absolute whitespace-nowrap text-[12.5px] font-semibold animate-placeholder-marquee text-primary/70">
                          {t('navbar.searchByProductNameCasNoCatalogue')}
                        </span>
                      </div>
                    </div>
                  )}
                  <button type="submit" className="absolute top-1/2 -translate-y-1/2 right-1.5 w-[34px] h-[34px] bg-primary text-white flex items-center justify-center rounded-full cursor-pointer z-10 hover:bg-primary/90 transition-colors shadow-sm">
                    {isSearching ? (
                      <FiLoader className="animate-spin" size={18} />
                    ) : (
                      <FiSearch size={18} />
                    )}
                  </button>
                </form>

                {/* Desktop Search Dropdown */}
                <AnimatePresence>
                  {showSearchDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white/95 backdrop-blur-xl border border-border/60 shadow-xl rounded-xl overflow-hidden z-50 flex flex-col"
                    >
                      {renderSearchDropdownBody(false)}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Middle: Desktop Menu */}
            <div className="hidden lg:flex items-center">
              {/* Company Dropdown removed */}

              {[
                { name: t('navbar.about') || 'About Us', path: '/about' },
              ].map((item) => {
                const active = isActivePath(item.path);
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`px-2 xl:px-3.2 py-2 text-sm font-semibold tracking-wider transition-all duration-300 group ${active ? 'text-primary' : 'text-heading hover:text-primary'}`}
                  >
                    <span className="relative inline-block pb-1 mt-0.5">
                      {item.name}
                      <span className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full transform transition-transform duration-300 origin-left bg-primary ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                    </span>
                  </Link>
                );
              })}

              {/* Products Dropdown */}
              <div
                className="relative group"
                onMouseEnter={() => setProductsOpen(true)}
                onMouseLeave={() => setProductsOpen(false)}
              >
                <button
                  onClick={() => setProductsOpen(!productsOpen)}
                  className={`relative flex items-center gap-1 px-2 xl:px-2 py-2 text-sm font-semibold tracking-wider transition-all duration-300 ${isProductsActive ? 'text-primary' : 'text-heading group-hover:text-primary'}`}
                >
                  <span className="relative inline-block pb-1 mt-0.5">
                    {t('navbar.products')}
                    <span className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full transform transition-transform duration-300 origin-left bg-primary ${isProductsActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                  </span>
                  <FiChevronDown className={`transition-transform duration-300 ${productsOpen ? 'rotate-180 text-primary' : ''}`} />
                </button>

                <AnimatePresence>
                  {productsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-[400px] bg-white shadow-2xl rounded-[20px] py-3 px-3 flex flex-col z-50 before:absolute before:-top-2 before:left-1/2 before:-translate-x-1/2 before:w-4 before:h-4 before:bg-white before:rotate-45"
                    >
                      {categories.length > 0 ? (
                        <div className="flex flex-col">
                          {categories.map((category, idx) => {
                            const Icon = category.icon;
                            const targetPath = category.slug === 'api-impurities-and-reference-standards'
                              ? `/product-categories-view/${category.slug}`
                              : `/products-view/${category.categoryName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('-')}`;
                            const isCatActive = decodeURIComponent(pathname).toLowerCase() === targetPath.toLowerCase();
                            return (
                              <motion.div
                                key={category._id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                              >
                                <Link
                                  to={targetPath}
                                  className={`group flex items-center justify-between px-3 py-1.5 border-b border-[#EAF2F4] last:border-b-0 hover:bg-primary/10 transition-all ${isCatActive ? 'bg-primary/10' : ''}`}
                                  onClick={() => setProductsOpen(false)}
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-[28px] h-[28px] rounded-md bg-[#E8F4F6] flex items-center justify-center text-[#1AA3B6] transition-colors shrink-0">
                                      <Icon size={15} strokeWidth={2} />
                                    </div>
                                    <span className={`font-bold text-[12.5px] leading-tight transition-colors ${isCatActive ? 'text-primary' : 'text-body group-hover:text-black'}`}>
                                      {translateContent(t, category.categoryName)}
                                    </span>
                                  </div>
                                  <LuChevronRight className="text-[#1AA3B6] transition-transform shrink-0 ml-2" size={14} strokeWidth={2.5} />
                                </Link>
                              </motion.div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="px-5 py-3 text-slate-400 text-sm">{t('navbar.loading')}</div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {[
                { name: t('navbar.services') || 'Services', path: '/services' },
                { name: t('navbar.quickEnquiry') || 'Quick Enquiry', path: '/quick-enquiry' },
                // { name: t('navbar.gallery') || 'Gallery', path: '/gallery' },
              ].map((item) => {
                const active = isActivePath(item.path);
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`px-2 xl:px-3.2 py-2 text-sm font-semibold tracking-wider transition-all duration-300 group ${active ? 'text-primary' : 'text-heading hover:text-primary'}`}
                  >
                    <span className="relative inline-block pb-1 mt-0.5">
                      {item.name}
                      <span className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full transform transition-transform duration-300 origin-left bg-primary ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                    </span>
                  </Link>
                );
              })}

              {/* Get In Touch Dropdown */}
              <div
                className="relative group"
                onMouseEnter={() => setContactOpen(true)}
                onMouseLeave={() => setContactOpen(false)}
              >
                <button
                  onClick={() => setContactOpen(!contactOpen)}
                  className={`relative flex items-center px-2 xl:px-3 gap-1 py-2 text-sm font-semibold tracking-wider whitespace-nowrap transition-all duration-300 ${isContactActive ? 'text-primary' : 'text-heading group-hover:text-primary'}`}
                >
                  <span className="relative inline-block pb-1 mt-0.5">
                    {t('navbar.getInTouch')}
                    <span className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full transform transition-transform duration-300 origin-left bg-primary ${isContactActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                  </span>
                  <FiChevronDown className={`transition-transform duration-300 ${contactOpen ? 'rotate-180 text-primary' : ''}`} />
                </button>

                <AnimatePresence>
                  {contactOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute top-full right-0 mt-2 w-[260px] bg-white shadow-2xl rounded-[20px] py-1 px-3 flex flex-col z-50 before:absolute before:-top-2 before:right-10 before:w-4 before:h-4 before:bg-white before:rotate-45"
                    >
                      <Link to="/careers" onClick={() => setContactOpen(false)} className={`group flex items-center justify-between px-3 py-1.5 border-b border-[#EAF2F4] last:border-b-0 hover:bg-primary/10 transition-all ${isActivePath('/careers') ? 'bg-primary/10' : ''}`}>
                        <div className="flex items-center gap-3">
                          <div className="w-[28px] h-[28px] rounded-md bg-[#E8F4F6] flex items-center justify-center text-[#1AA3B6] transition-colors shrink-0">
                            <LuBriefcase size={15} strokeWidth={2} />
                          </div>
                          <span className={`font-bold text-[12.5px] leading-tight transition-colors ${isActivePath('/careers') ? 'text-primary' : 'text-body group-hover:text-black'}`}>
                            {t('navbar.careers')}
                          </span>
                        </div>
                        <LuChevronRight className="text-[#1AA3B6] transition-transform shrink-0 ml-2" size={14} strokeWidth={2.5} />
                      </Link>
                      <Link to="/contact" onClick={() => setContactOpen(false)} className={`group flex items-center justify-between px-3 py-1.5 border-b border-[#EAF2F4] last:border-b-0 hover:bg-primary/10 transition-all ${isActivePath('/contact') ? 'bg-primary/10' : ''}`}>
                        <div className="flex items-center gap-3">
                          <div className="w-[28px] h-[28px] rounded-md bg-[#E8F4F6] flex items-center justify-center text-[#1AA3B6] transition-colors shrink-0">
                            <LuPhone size={15} strokeWidth={2} />
                          </div>
                          <span className={`font-bold text-[12.5px] leading-tight transition-colors ${isActivePath('/contact') ? 'text-primary' : 'text-body group-hover:text-black'}`}>
                            {t('navbar.contact')}
                          </span>
                        </div>
                        <LuChevronRight className="text-[#1AA3B6] transition-transform shrink-0 ml-2" size={14} strokeWidth={2.5} />
                      </Link>

                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>



            {/* Mobile Icons & Toggle */}
            <div className="flex lg:hidden items-center gap-1 sm:gap-2 shrink-0">
              <button
                className="relative flex items-center justify-center p-2 rounded-xl transition-all duration-300 border border-transparent hover:bg-primary/5 hover:border-primary/20 hover:text-primary text-heading"
                onClick={() => { setMobileSearchOpen(!mobileSearchOpen); setIsOpen(false); }}
              >
                <FiSearch size={22} className="transition-colors duration-300 text-body" />
              </button>
              <button
                className="p-2 rounded-lg transition-colors text-heading hover:bg-background"
                onClick={() => setIsOpen(!isOpen)}
              >
                {isOpen ? <FiX size={26} /> : <FiMenu size={26} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search Dropdown Toggle */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden w-full bg-white border-t border-border px-4 py-3 shadow-md absolute top-full left-0 z-40"
              style={{ overflow: showSearchDropdown ? 'visible' : 'hidden' }}
              ref={mobileSearchRef}
            >
              <div className="flex gap-2 items-center">
                <form onSubmit={handleSearchSubmit} className="relative flex-1">
                  <input
                    type="text"
                    placeholder={t('navbar.search')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value.trimStart())}
                    onFocus={() => { if (searchQuery.trim()) setShowSearchDropdown(true); }}
                    className="w-full pl-4 pr-12 py-2.5 bg-background border border-border rounded-xl text-heading placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all text-sm"
                    autoFocus
                  />
                  <button type="submit" className="absolute top-1/2 -translate-y-1/2 right-1.5 w-[32px] h-[32px] bg-primary text-white flex items-center justify-center rounded-lg cursor-pointer hover:bg-primary/90 transition-colors shadow-sm">
                    {isSearching ? <FiLoader className="animate-spin" size={16} /> : <FiSearch size={16} />}
                  </button>
                </form>
                <button
                  type="button"
                  onClick={() => { setMobileSearchOpen(false); setShowSearchDropdown(false); setSearchQuery(''); }}
                  className=" text-slate-500 hover:text-primary transition-colors"
                >
                  <FiX size={24} />
                </button>
              </div>

              {/* Mobile Search Results */}
              <AnimatePresence>
                {showSearchDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute top-full left-4 right-4 mt-2 bg-white border border-border/60 shadow-lg rounded-xl overflow-hidden z-50 flex flex-col"
                  >
                    {renderSearchDropdownBody(true)}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-border overflow-hidden shadow-2xl absolute top-full left-0 w-full z-40"
            >
              <div className="container mx-auto px-6 py-6 flex flex-col space-y-2 max-h-[calc(100vh-60px)] overflow-y-auto">

                <Link to="/" className={`py-3 border-b border-border transition-colors ${isHomePage ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>
                  <span className={`inline-block ${isHomePage ? 'border-b-2 border-primary pb-0.5' : ''}`}>{t('navbar.home')}</span>
                </Link>
                <Link to="/about" className={`py-3 border-b border-border transition-colors ${isActivePath('/about') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>
                  <span className={`inline-block ${isActivePath('/about') ? 'border-b-2 border-primary pb-0.5' : ''}`}>{t('navbar.about') || 'About'}</span>
                </Link>

                <div className="py-2 border-b border-border">
                  <button
                    onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
                    className={`w-full flex items-center justify-between font-semibold py-2 uppercase tracking-wider text-sm ${isProductsActive ? 'text-primary' : 'text-heading'}`}
                  >
                    <span className={isProductsActive ? 'border-b-2 border-primary pb-0.5' : ''}>{t('navbar.products')}</span>
                    <FiChevronDown className={`transition-transform duration-300 ${mobileProductsOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {mobileProductsOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col space-y-2 pl-4 pt-2 pb-2">
                          {categories.map(category => (
                            <Link
                              key={category._id}
                              to={category.slug === 'api-impurities-and-reference-standards'
                                ? `/product-categories-view/${category.slug}`
                                : `/products-view/${category.categoryName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('-')}`
                              }
                              className="text-heading hover:text-primary py-1.5 transition-colors text-sm"
                              onClick={() => setIsOpen(false)}
                            >
                              {translateContent(t, category.categoryName)}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link to="/services" className={`py-3 border-b border-border transition-colors ${isActivePath('/services') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>
                  <span className={`inline-block ${isActivePath('/services') ? 'border-b-2 border-primary pb-0.5' : ''}`}>{t('navbar.services') || 'Services'}</span>
                </Link>
                <Link to="/quick-enquiry" className={`py-3 border-b border-border transition-colors ${isActivePath('/quick-enquiry') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>
                  <span className={`inline-block ${isActivePath('/quick-enquiry') ? 'border-b-2 border-primary pb-0.5' : ''}`}>{t('navbar.quickEnquiry') || 'Quick Enquiry'}</span>
                </Link>

                {/* <Link to="/gallery" className="text-heading hover:text-primary py-3 border-b border-border transition-colors font-medium" onClick={() => setIsOpen(false)}>{t('navbar.gallery') || 'Gallery'}</Link> */}

                <Link to="/compare" className={`flex items-center justify-between py-3 border-b border-border transition-colors ${isActivePath('/compare') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>
                  <span className={isActivePath('/compare') ? 'border-b-2 border-primary pb-0.5' : ''}>{t('navbar.compare') || 'Compare Products'}</span>
                  {compareItems?.length > 0 && <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded-full">{compareItems.length}</span>}
                </Link>

                <Link to="/wishlist" className={`flex items-center justify-between py-3 border-b border-border transition-colors ${isActivePath('/wishlist') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>
                  <span className={isActivePath('/wishlist') ? 'border-b-2 border-primary pb-0.5' : ''}>{t('navbar.wishlist') || 'Wishlist'}</span>
                  {wishlistCount > 0 && <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded-full">{wishlistCount}</span>}
                </Link>

                <div className="py-2 border-b border-border">
                  <button
                    onClick={() => setMobileContactOpen(!mobileContactOpen)}
                    className={`w-full flex items-center justify-between font-semibold py-2 uppercase tracking-wider text-sm ${isContactActive ? 'text-primary' : 'text-heading'}`}
                  >
                    <span className={isContactActive ? 'border-b-2 border-primary pb-0.5' : ''}>{t('navbar.getInTouch') || t('navbar.getInTouch3')}</span>
                    <FiChevronDown className={`transition-transform duration-300 ${mobileContactOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {mobileContactOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col space-y-2 pl-4 pt-2 pb-2">
                          <Link to="/news" className={`py-1.5 transition-colors text-sm ${isActivePath('/news') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>{t('navbar.news') || 'News'}</Link>
                          <Link to="/careers" className={`py-1.5 transition-colors text-sm ${isActivePath('/careers') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>{t('navbar.careers') || 'Careers'}</Link>
                          <Link to="/contact" className={`py-1.5 transition-colors text-sm ${isActivePath('/contact') ? 'text-primary font-semibold' : 'text-heading hover:text-primary'}`} onClick={() => setIsOpen(false)}>{t('navbar.contact') || 'Contact'}</Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Mobile Language Switcher */}
                <div className="py-2 border-b border-border" onKeyDown={event => {
                  if (event.key === 'Escape') {
                    mobileLanguageButton.current.focus();
                    setMobileLangOpen(false);
                  }
                }}>
                  <button
                    onClick={() => setMobileLangOpen(!mobileLangOpen)}
                    ref={mobileLanguageButton}
                    aria-expanded={mobileLangOpen}
                    className="w-full flex items-center justify-between font-semibold text-heading py-2 uppercase tracking-wider text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <FiGlobe size={16} className="text-primary" />
                      <span>{t('navbar.language')} ({currentLang.toUpperCase()})</span>
                    </span>
                    <FiChevronDown className={`transition-transform duration-300 ${mobileLangOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {mobileLangOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-2 gap-2 pl-2 pt-2 pb-2">
                          {languages.map((lang) => (
                            <button
                              key={lang.code}
                              lang={lang.code}
                              aria-pressed={currentLang === lang.code}
                              onClick={() => {
                                i18n.changeLanguage(lang.code);
                                setMobileLangOpen(false);
                                setIsOpen(false);
                              }}
                              className={`text-left px-3 py-2 text-xs rounded-lg transition-colors flex items-center justify-between ${currentLang === lang.code
                                ? 'text-white bg-[#084553] font-bold'
                                : 'text-heading hover:bg-primary/5 hover:text-primary bg-slate-50'
                                }`}
                            >
                              <span>{lang.name}</span>
                              {currentLang === lang.code && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
