import { translateContent, localizedField } from '../i18n/content';
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import apiClient, { API_BASE_URL } from '../api/apiClient';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import RecentlyViewed from '../components/products/RecentlyViewed';
import CountryAutocomplete from '../components/common/CountryAutocomplete';
import ProductShareButton from '../components/common/ProductShareButton';
import SEO from '../components/common/SEO';

import {
  FiBox, FiTag, FiSend, FiShoppingCart, FiInfo, FiChevronRight,
  FiCheckCircle, FiLock, FiCommand, FiAperture,
  FiGlobe, FiHeadphones, FiClock, FiArrowLeft, FiX, FiClipboard, FiChevronDown, FiDollarSign, FiHeart, FiMail
} from 'react-icons/fi';
import {
  BsShieldCheck, BsSnow, BsFileEarmarkText, BsClipboardData
} from 'react-icons/bs';
import {
  LuBeaker, LuHexagon, LuPanelRightDashed
} from 'react-icons/lu';
import { TbHexagon, TbCertificate } from 'react-icons/tb';
import { FaFlask, FaBalanceScale, FaWhatsapp } from 'react-icons/fa';

const GENERIC_CATEGORY_SLUGS = new Set([
  'nitroso-impurities',
  'nitroso',
  'api-impurities-and-reference-standards',
  'peptides',
  'isotope-labelled-compounds',
  'metabolites',
  'drug-metabolites',
  'phytochemicals',
  'pharmaceutical-intermediates',
  'intermediates',
  'catalysts',
  'fine-chemicals',
  'agro-chemicals',
  'cro-molecules',
]);

const isGenericCategory = (slugOrHeading = '') => {
  const s = String(slugOrHeading).toLowerCase().trim();
  if (!s) return true;
  if (GENERIC_CATEGORY_SLUGS.has(s)) return true;
  return (
    s.includes('nitroso') ||
    s.includes('nitrosamine') ||
    s.includes('isotope') ||
    s.includes('peptide') ||
    s.includes('metabolite') ||
    s.includes('phytochemical') ||
    s.includes('intermediate') ||
    s.includes('catalyst') ||
    s.includes('fine chemical') ||
    s.includes('agro chemical') ||
    s.includes('cro molecule') ||
    s === 'api impurities' ||
    s === 'api impurities & reference standards'
  );
};

const extractApiName = (name = '') => {
  if (!name) return '';
  let clean = name.split(';')[0].split(',')[0].trim();
  // Strip Nitroso prefixes (e.g. "N- Nitroso ", "N-Nitroso-", "4-Nitroso ")
  clean = clean.replace(/^(?:N\s*[-–—]\s*|O\s*[-–—]\s*)?Nitroso\s*[-–—]?\s*/i, '');
  clean = clean.replace(/^(?:\d+\s*[-–—]\s*)?Nitroso\s*[-–—]?\s*/i, '');
  // Strip Isotope prefixes
  clean = clean.replace(/^(?:Deuterated|Isotope(?:\s+Labelled)?|Stable\s+Isotope)\s+/i, '');
  clean = clean.replace(/^\[(?:13C\d*|15N\d*|D\d*|\s*,)+\]\s*/i, '');
  // Strip Desmethyl prefixes
  clean = clean.replace(/^(?:N\s*[-–—]\s*)?Desmethyl\s+/i, '');
  clean = clean.replace(/^(?:N\s*[-–—]\s*)?Desethyl\s+/i, '');
  clean = clean.replace(/^(?:N\s*[-–—]\s*)?Demethyl\s+/i, '');
  // Strip Impurity suffixes
  clean = clean.replace(/\s+(?:EP|USP|BP|IP|JP)?\s*(?:Related\s+Compound|Impurity|Reference\s+Standard|Standard|Metabolite|Intermediate)\s+[A-Za-z0-9\-]+$/i, '');
  clean = clean.replace(/\s+(?:EP|USP|BP|IP|JP)?\s*(?:Related\s+Compound|Impurity|Reference\s+Standard|Standard|Metabolite|Intermediate)$/i, '');
  // Strip trailing isotope tags (e.g. "-d3", " D4", " (D6)")
  clean = clean.replace(/[-_\s]+d\d+$/i, '');
  clean = clean.replace(/\s*\([D\d]+\)$/i, '');
  return clean.trim();
};

export default function ProductDetails() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const navigate = useNavigate();
  const [isDescOpen, setIsDescOpen] = useState(true);
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, cartItems } = useCart();
  const { addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist, wishlist } = useWishlist();
  const { addToCompare, compareItems, removeFromCompare } = useCompare();
  const { user } = useAuth();
  const [showAuthAlert, setShowAuthAlert] = useState(false);
  const [pendingDownload, setPendingDownload] = useState('Document');
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [quoteFormType, setQuoteFormType] = useState('quote');
  const [quoteFormData, setQuoteFormData] = useState({
    customerName: '',
    companyName: '',
    email: '',
    phone: '',
    country: '',
    role: '',
    message: '',
    poNumber: ''
  });
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteSubmitStatus, setQuoteSubmitStatus] = useState(null);
  const [showImageZoom, setShowImageZoom] = useState(false);
  const [isIndianUser, setIsIndianUser] = useState(false);

  useEffect(() => {
    // Fetch user location based on IP to hide pricing for Indian users
    const checkUserLocation = async () => {
      try {
        const res = await apiClient.get('/location');
        if (res.data?.success && res.data?.data?.country === 'IN') {
          // setIsIndianUser(true);
        }
      } catch (error) {
        console.error('Failed to icheck user location:', error);
        // Defaulting to false (show pricing) if the API fails
      }
    };

    checkUserLocation();
  }, []);

  const handleQuoteChange = (e) => {
    setQuoteFormData({ ...quoteFormData, [e.target.name]: e.target.value });
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingQuote(true);
    setQuoteSubmitStatus(null);

    try {
      const endpoint = quoteFormType === 'checkout'
        ? '/pricing'
        : '/inquiries';

      const res = await apiClient.post(endpoint, {
        ...quoteFormData,
        inquiryType: quoteFormType === 'checkout' ? 'Pricing Request' : 'Quote Request',
        sourceForm: quoteFormType === 'checkout' ? 'Product Details - Checkout Request Modal' : 'Product Details - Quote Request Modal',
        productInterested: product?.name || '',
        chemicalName: product?.chemicalName || product?.name || '',
        casNo: product?.casNumber || '',
        items: [{
          productId: product?._id,
          name: product?.name,
          cas: product?.casNumber,
          quantity: 1,
          unit: 'ea'
        }]
      }, {
        headers: user ? { Authorization: `Bearer ${user.token}` } : {}
      });

      if (res.data.success) {
        setQuoteSubmitStatus({ type: 'success', message: 'Quote request submitted successfully!' });
        setQuoteFormData({ customerName: '', companyName: '', email: '', phone: '', country: '', role: '', message: '', poNumber: '' });
        setTimeout(() => {
          setShowQuoteForm(false);
          setQuoteSubmitStatus(null);
        }, 3000);
      }
    } catch (error) {
      setQuoteSubmitStatus({ type: 'error', message: error.response?.data?.message || 'Failed to submit quote request.' });
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const [downloadNotice, setDownloadNotice] = useState(null);
  const [downloadingDoc, setDownloadingDoc] = useState(null);

  const handleDownload = async (docType) => {
    if (!product) return;

    const rawType = (docType || '').toLowerCase();
    let typeKey = 'msds';
    let label = 'MSDS';
    let docKey = 'msds';

    if (rawType.includes('draft')) {
      typeKey = 'draft-coa';
      label = 'Draft COA';
      docKey = 'draftCoa';
    } else if (rawType.includes('coa')) {
      typeKey = 'coa';
      label = 'COA';
      docKey = 'coa';
    }

    // 1. If user is not logged in: display login prompt and open auth modal
    if (!user) {
      setPendingDownload(label);
      setShowAuthAlert(true);
      setDownloadNotice({
        type: 'warning',
        docLabel: label,
      });
      return;
    }

    const showUnavailableNotice = () => {
      setDownloadNotice({
        type: 'info',
        docLabel: label,
        message: 'We are updating it, request us for the document.',
      });
    };

    const summaryEntry = product.documentSummary?.[docKey];
    const docEntry = product.documents?.[docKey];
    const directUrl =
      summaryEntry?.url ||
      (docKey === 'msds' ? product.msdsUrl : docKey === 'draftCoa' ? product.draftCoaUrl : product.coaUrl) ||
      docEntry?.url;
    const isAvailable = Boolean(
      summaryEntry?.available ||
      (docKey === 'msds' ? product.hasMsds : docKey === 'draftCoa' ? product.hasDraftCoa : product.hasCoa) ||
      directUrl
    );

    // 2. If user is logged in and no document is present: show request notice
    if (!isAvailable) {
      showUnavailableNotice();
      return;
    }

    // 3. Document is present: download it directly
    setDownloadNotice(null);
    const downloadUrl =
      summaryEntry?.downloadUrl ||
      `${API_BASE_URL}/products/${encodeURIComponent(product.slug || product._id)}/download/${typeKey}`;
    const fallbackFileName =
      summaryEntry?.fileName ||
      docEntry?.fileName ||
      `${product.slug || 'document'}-${typeKey}.pdf`;

    try {
      setDownloadingDoc(typeKey);
      const response = await fetch(downloadUrl, {
        headers: { Accept: 'application/pdf, application/octet-stream, */*' },
      });
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || contentType.includes('application/json')) {
        showUnavailableNotice();
        return;
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fallbackFileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      if (directUrl) {
        const link = document.createElement('a');
        link.href = directUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.download = fallbackFileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        showUnavailableNotice();
      }
    } finally {
      setDownloadingDoc(null);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProduct = async () => {
      try {
        setLoading(true);
        let actualSlug = slug;
        const cleanParam = actualSlug.replace(/\s*\([^)]*\)/g, '').trim();
        const isCasParam = /^\d{2,7}-\d{2}-\d$/.test(cleanParam);
        const matchesPrimaryCas = (item, cas) => {
          const primaryCas = String(item?.specifications?.casNumber || item?.casNumber || '');
          const cleanItemCas = primaryCas.replace(/\s*\([^)]*\)/g, '').trim();
          return cleanItemCas === cas || primaryCas.toLowerCase().startsWith(cas.toLowerCase());
        };

        let res;
        try {
          res = await apiClient.get(`/products/${encodeURIComponent(cleanParam || actualSlug)}`);
          // Guard: if an older backend resolved by Alternate CAS instead of the primary CAS owner, resolve primary owner
          if (isCasParam && res?.data?.success && !matchesPrimaryCas(res.data.data, cleanParam)) {
            const searchRes = await apiClient.get(`/products?search=${encodeURIComponent(cleanParam)}`);
            const exactOwner = searchRes?.data?.data?.find(p => matchesPrimaryCas(p, cleanParam));
            if (exactOwner?.slug && exactOwner.slug !== res.data.data?.slug) {
              actualSlug = exactOwner.slug;
              res = await apiClient.get(`/products/${encodeURIComponent(exactOwner.slug)}`);
            }
          }
        } catch (fetchErr) {
          // If direct slug/CAS/name lookup fails (e.g. legacy URLs like "24-Lamotrigine-Intermediate-2790"),
          // try stripped lowercase slug first, then fallback to search
          try {
            const legacySlug = cleanParam
              .replace(/-\d+$/, '')
              .toLowerCase()
              .replace(/[^a-z0-9-]+/g, '-')
              .replace(/-+/g, '-')
              .replace(/^-+|-+$/g, '');

            if (legacySlug && legacySlug !== cleanParam) {
              try {
                const legacyRes = await apiClient.get(`/products/${encodeURIComponent(legacySlug)}`);
                if (legacyRes?.data?.success && legacyRes.data.data) {
                  res = legacyRes;
                  actualSlug = legacyRes.data.data.slug || legacySlug;
                }
              } catch (_) {
                // Continue to search fallback
              }
            }

            if (!res?.data?.success) {
              const cleanQuery = cleanParam.replace(/-\d+$/, '').replace(/-/g, ' ').trim();
              const searchFallback = await apiClient.get(`/products?search=${encodeURIComponent(cleanQuery)}`);
              if (searchFallback.data?.success && searchFallback.data.data?.length > 0) {
                const matched = searchFallback.data.data.find(
                  p => p.slug?.toLowerCase() === actualSlug.toLowerCase() || p.slug?.toLowerCase() === legacySlug || p.name?.toLowerCase() === cleanParam.toLowerCase()
                ) || searchFallback.data.data[0];
                if (matched) {
                  actualSlug = matched.slug;
                  res = await apiClient.get(`/products/${encodeURIComponent(matched.slug)}`);
                }
              }
            }
          } catch (fallbackErr) {
            console.error("Fallback search failed", fallbackErr);
          }
        }

        if (res?.data?.success) {
          const currentProduct = res.data.data;
          if (currentProduct?.slug && slug !== currentProduct.slug) {
            window.history.replaceState(null, '', `/products/${currentProduct.slug}`);
          }
          setProduct(currentProduct);
          // Increment view count in the background
          apiClient.post(`/products/${encodeURIComponent(currentProduct.slug || actualSlug)}/view`).catch(err => console.error("View count error", err));

          const mainHeading = currentProduct.mainProduct?.heading || '';
          const mainLink = currentProduct.mainProduct?.p_link || currentProduct.mainProduct?.slug || '';

          // Determine the target API name (avoid using generic category slugs like 'nitroso-impurities')
          let targetApiName = '';
          if (mainHeading && !isGenericCategory(mainHeading) && !isGenericCategory(mainLink)) {
            targetApiName = mainHeading;
          } else {
            targetApiName = extractApiName(currentProduct.name);
          }

          if (targetApiName) {
            const requests = [
              apiClient.get(`/products/${encodeURIComponent(targetApiName)}/subproducts?limit=1000`).catch(() => null),
              apiClient.get(`/products?search=${encodeURIComponent(targetApiName)}&limit=1000`).catch(() => null)
            ];

            Promise.all(requests)
              .then(([subProdRes, searchRes]) => {
                const mergedMap = new Map();
                const lowerApi = targetApiName.toLowerCase();

                const addValidItems = (list) => {
                  if (!Array.isArray(list)) return;
                  list.forEach(p => {
                    if (!p || String(p._id) === String(currentProduct._id)) return;
                    const pName = (p.name || '').toLowerCase();
                    const pHeading = (p.mainProduct?.heading || '').toLowerCase();
                    const pLink = (p.mainProduct?.p_link || p.mainProduct?.slug || '').toLowerCase();

                    // Ensure the product belongs to this API family
                    const isMatch =
                      pHeading === lowerApi ||
                      pLink === lowerApi ||
                      pName.includes(lowerApi);

                    if (isMatch) {
                      mergedMap.set(String(p._id), p);
                    }
                  });
                };

                if (subProdRes?.data?.success && Array.isArray(subProdRes.data.data)) {
                  addValidItems(subProdRes.data.data);
                }
                if (searchRes?.data?.success && Array.isArray(searchRes.data.data)) {
                  addValidItems(searchRes.data.data);
                }

                let related = Array.from(mergedMap.values());
                related.sort((a, b) => {
                  const catA = a.specifications?.catalogueNumber || a.catalogueNumber || '';
                  const catB = b.specifications?.catalogueNumber || b.catalogueNumber || '';
                  return catA.localeCompare(catB, undefined, { numeric: true, sensitivity: 'base' });
                });
                setRelatedProducts(related);
              })
              .catch(err => console.error("Error fetching related products:", err));
          } else if (mainLink && !isGenericCategory(mainLink)) {
            apiClient.get(`/products/${encodeURIComponent(mainLink)}/subproducts`)
              .then(relRes => {
                if (relRes.data?.success && relRes.data.data) {
                  let related = relRes.data.data.filter(p => p._id !== currentProduct._id);
                  related.sort((a, b) => {
                    const catA = a.specifications?.catalogueNumber || a.catalogueNumber || '';
                    const catB = b.specifications?.catalogueNumber || b.catalogueNumber || '';
                    return catA.localeCompare(catB, undefined, { numeric: true, sensitivity: 'base' });
                  });
                  setRelatedProducts(related);
                }
              })
              .catch(err => console.error("Error fetching related products:", err));
          }

          // Add to recently viewed in localStorage
          try {
            let recent = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
            const productToSave = {
              _id: currentProduct._id,
              name: currentProduct.name,
              slug: currentProduct.slug,
              image: currentProduct.image,
              casNumber: currentProduct.casNumber,
              molecularFormula: currentProduct.molecularFormula,
              molecularWeight: currentProduct.molecularWeight
            };

            // Remove if already exists to move it to the front
            recent = recent.filter(p => p._id !== currentProduct._id);
            recent.unshift(productToSave);

            // Keep only the last 6 items
            if (recent.length > 6) {
              recent.pop();
            }
            localStorage.setItem('recentlyViewed', JSON.stringify(recent));

            // Dispatch a custom event to notify other components (like the RecentlyViewed component)
            window.dispatchEvent(new Event('recentlyViewedUpdated'));
          } catch (e) {
            console.error('Error updating recently viewed:', e);
          }
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center bg-[#F8FBFC]">
        <SEO title={t('productDetails.loadingProduct2')} />
        <div className="w-12 h-12 border-4 border-[#1AA3B6]/20 border-t-[#1AA3B6] rounded-full animate-spin mb-4"></div>
        <p className="text-slate-600 font-semibold text-lg">{t('productDetails.loadingProduct')}</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center bg-[#F8FBFC] px-4 text-center">
        <SEO title={t('productDetails.productNotFound')} noIndex={true} />
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
          <FiBox size={32} />
        </div>
        <h2 className="text-2xl font-bold text-heading mb-2">{t('productDetails.productNotFound')}</h2>
        <p className="text-slate-500 max-w-md mb-6">
          {t('productDetails.weCouldnTFindTheProductDetails')}
        </p>
        <Link
          to="/product-categories-view/api-impurities-and-reference-standards"
          className="px-6 py-3 bg-[#1AA3B6] hover:bg-[#0B7285] text-white font-bold rounded-xl shadow-md transition-colors"
        >
          {t('productDetails.browseAllProducts')}
        </Link>
      </div>
    );
  }

  const renderImageCard = () => (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-[#EAF2F4] p-5 relative flex flex-col items-center min-h-[300px]">

      {/* Wishlist & Share Buttons (Top Left) */}
      <div className="absolute top-3.5 left-3.5 z-40 flex items-center gap-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`p-2 rounded-xl transition-all duration-300 active:scale-90 hover:scale-105 shadow-sm border cursor-pointer ${isInWishlist(product._id)
            ? 'bg-rose-50 text-rose-500 border-rose-200'
            : 'bg-white/90 backdrop-blur-sm text-[#0B7285] border-[#EAF2F4] hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200'
            }`}
          title={isInWishlist(product._id) ? t('wishlist.removeFromWishlist') : t('common.addToWishlist')}
        >
          <FiHeart size={18} className={isInWishlist(product._id) ? "fill-rose-500" : ""} />
        </button>
        <ProductShareButton product={product} align="left" />
      </div>

      <div className="absolute top-3.5 right-3.5 z-40 pointer-events-auto">
        {(() => {
          const avail = (product.availability || 'In Stock').toLowerCase();
          const isStock = avail === 'in stock';
          const isUnder = avail === 'under synthesis';
          return (
            <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1.5 ${isStock
              ? 'bg-[#1AA3B6] text-white border-0 animate-pulse'
              : isUnder
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-orange-50 text-orange-600 border border-orange-100'
              }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isStock ? 'bg-white' : isUnder ? 'bg-amber-500 animate-pulse' : 'bg-orange-500'
                }`}></span>
              {translateContent(t, product.availability || 'In Stock')}
            </span>
          );
        })()}
      </div>

      <div className="relative z-10 flex-grow flex items-center justify-center w-full mb-4 pt-8">
        <div className="w-full flex items-center justify-center transition-all duration-300">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name?.split(';')[0] || "Product Image"}
              onClick={(e) => {
                e.stopPropagation();
                setShowImageZoom(true);
              }}
              className="max-w-full w-auto h-auto max-h-[350px] md:max-h-[450px] object-contain mix-blend-multiply drop-shadow-lg cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
              title={t('productDetails.clickToZoom')}
            />
          ) : (
            <div className="w-full h-[260px] md:h-[340px] flex flex-col items-center justify-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 text-slate-400 p-6">
              <FaFlask size={44} className="text-slate-300 mb-2" />
              <span className="text-xs font-semibold text-slate-500">{t('productDetails.chemicalStructurePending')}</span>
              <span className="text-[11px] text-slate-400 mt-0.5">{t('productDetails.availableOnRequest')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 w-full justify-center relative z-20 mt-auto">
        <div className="flex flex-col sm:flex-row gap-2 w-full">
          <button
            onClick={() => addToCart(product)}
            className="flex items-center gap-2 py-2 bg-[#1AA3B6] text-white hover:bg-[#0B7285] border-0 shadow-sm rounded-lg text-[14px] font-bold flex-1 justify-center whitespace-nowrap transition-colors cursor-pointer w-full"
          >
            <span>
              {cartItems.some(item => item.id === product._id) ? <FiCheckCircle size={18} /> : <FiShoppingCart size={18} />}
            </span>
            <span>{cartItems.some(item => item.id === product._id) ? t('productDetails.addedToRfq') : t('common.addToCart')}</span>
          </button>
          <button
            onClick={() => {
              const url = `${window.location.origin}/products/${product.slug}`;
              const text = t('productDetails.glpPharmaProductDetailsProductCatNo', { name: product.name?.split(';')[0] || 'N/A', catalogue: product.specifications?.catalogueNumber || product.catalogueNumber || 'N/A', cas: product.specifications?.casNumber || product.casNumber || 'N/A', formula: product.specifications?.molecularFormula || product.molecularFormula || 'N/A', weight: product.specifications?.molecularWeight || product.molecularWeight || 'N/A', category: translateContent(t, (product.category?.categoryName || product.category || 'N/A').replace('API IMPURITIES & REFERENCE STANDARDS', 'API Impurities & Reference Standards')), family: product.mainProduct?.heading || product.mainProduct?.name || 'N/A', availability: translateContent(t, product.availability || 'In Stock'), url });
              window.open(`https://wa.me/917093019389?text=${encodeURIComponent(text)}`, '_blank');
            }}
            className="flex items-center gap-2 py-2 bg-[#25D366] text-white hover:bg-[#128C7E] border-0 shadow-sm rounded-lg text-[14px] font-bold flex-1 justify-center whitespace-nowrap transition-colors cursor-pointer w-full">
            <span><FiSend size={18} /></span>
            <span>{t('productDetails.whatsAppEnquiry')}</span>
          </button>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            if (compareItems.some(item => item._id === product._id)) {
              removeFromCompare(product._id);
            } else {
              addToCompare(product);
            }
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-300 border text-[13px] font-extrabold w-full shadow-md hover:shadow-lg ${compareItems.some(item => item._id === product._id) ? 'bg-[#1AA3B6] text-white border-[#1AA3B6]' : 'bg-white text-[#0B7285] border-[#1AA3B6]/30 hover:border-[#1AA3B6]/60 hover:bg-[#F0F7F9]'}`}
          title={compareItems.some(item => item._id === product._id) ? t('productDetails.removeFromCompare') : t('navbar.compare')}
        >
          <LuPanelRightDashed size={16} />
          <span>{compareItems.some(item => item._id === product._id) ? t('productDetails.addedToCompare') : t('productDetails.addToCompare')}</span>
        </button>
      </div>
    </div>
  );

  const renderDescriptionAccordion = () => (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300 border border-[#EAF2F4] overflow-hidden">
      <div
        onClick={() => setIsDescOpen(!isDescOpen)}
        className="flex items-center justify-between p-4 cursor-pointer bg-background/50 hover:bg-background transition-colors"
      >
        <div className="flex items-center gap-2">
          <FiInfo className="text-[#0B7285]" size={18} />
          <h3 className="text-[13px] font-bold text-heading uppercase tracking-wider">{t('productDetails.productDescription')}</h3>
        </div>
        <div className={`transform transition-transform duration-300 ${isDescOpen ? 'rotate-90' : ''}`}>
          <FiChevronRight size={18} className="text-slate-400" />
        </div>
      </div>

      <div className={`transition-all duration-300 ease-in-out ${isDescOpen ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
        <div className="p-4 pt-0">
          <div className="w-full h-px bg-[#F0F6F8] mb-3"></div>
          <p className="text-slate-700 text-[13px] leading-relaxed font-normal">
            <span className="font-bold text-heading">{product.name} | {product.casNumber}</span> {t('productDetails.defaultDescSuffix')} <br /><br />

            {t('productDetails.supplyDescription', { name: product.name, cas: product.casNumber })}
          </p>
        </div>
      </div>
    </div>
  );

  const renderUsageAndDisclaimer = () => (
    <div className="flex flex-col gap-4">
      {/* Usage Note */}
      <div className="bg-orange-50 border border-orange-100 rounded-2xl p-2 shadow-sm">
        <h3 className="text-[13px] font-bold text-orange-600 uppercase tracking-wider mb-2 flex items-center gap-2">
          <FiInfo size={16} /> {t('productDetails.usageNote')}
        </h3>
        <p className="text-[14px] text-body font-medium leading-relaxed">
          {t('productDetails.thisProductIsForLaboratoryResearchAnd')}
        </p>
      </div>

      {/* Disclaimer */}
      <div className="bg-rose-50 border border-rose-100 rounded-2xl p-2 shadow-sm">
        <h3 className="text-[13px] font-bold text-rose-600 uppercase tracking-wider mb-2 flex items-center gap-2">
          <FiInfo size={16} /> {t('productDetails.disclaimer')}
        </h3>
        <p className="text-[14px] text-rose-900/80 font-medium leading-relaxed">
          {t('productDetails.thePaslProductInformationReflectsExistingKnowledge')}
        </p>
      </div>
    </div>
  );

  const casNumber = product.specifications?.casNumber || product.casNumber || '';
  const mainDrugName = product.mainProduct?.heading || product.mainProduct?.name || '';
  const cleanName = product.name?.split(';')[0]?.trim() || '';
  const seoTitle = `${cleanName}${casNumber ? ` (CAS ${casNumber})` : ''}${mainDrugName ? t('productDetails.familyStandards', { family: mainDrugName }) : ''}`;
  const seoDescription = t('productDetails.highPurityWithCertifiedAnalyticalDocumentationCoa', { cleanName, cas: casNumber ? ` (CAS ${casNumber})` : '', type: translateContent(t, product.productType || 'impurity standard') });

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": cleanName,
    "image": product.image || "https://glp-pharma.vercel.app/logo.png",
    "description": seoDescription,
    "sku": product.specifications?.catalogueNumber || product.catalogueNumber || product._id,
    ...(casNumber ? { "mpn": casNumber } : {}),
    "brand": {
      "@type": "Brand",
      "name": "GLP Pharma Standards"
    },
    "offers": {
      "@type": "AggregateOffer",
      "priceCurrency": "USD",
      "availability": (product.availability || 'In Stock').toLowerCase().includes('stock')
        ? "https://schema.org/InStock"
        : "https://schema.org/PreOrder"
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FBFC] font-sans text-heading">
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonical={`/products/${product.slug}`}
        ogType="product"
        image={product.image}
        schema={productSchema}
      />

      {/* Header Section with detailspageBG */}
      <div
        className="relative overflow-hidden pt-10 md:pt-12 pb-28 border-b border-border/60 shadow-sm bg-white"
        style={{
          backgroundImage: "url('/images/detailspageBG.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="flex flex-col md:flex-row justify-center items-center w-full">
            <div className="w-full flex flex-col items-center">
              {/* Breadcrumb */}
              <div className="flex justify-center items-center gap-2 text-[15px] text-slate-700 font-medium mb-3 flex-wrap">
                <Link to="/" className="text-slate-600 hover:text-[#1AA3B6] transition-colors">{t('productDetails.breadcrumbHome')}</Link>
                <FiChevronRight className="text-slate-400 text-[14px] " />
                <Link to={`/product-categories-view/${product.category?.slug || 'api-impurities-and-reference-standards'}`} className="text-slate-600 hover:text-[#1AA3B6] transition-colors">{translateContent(t, (typeof product.category === 'string' ? product.category : product.category?.categoryName || 'API Impurities').replace('API IMPURITIES & REFERENCE STANDARDS', 'API Impurities & Reference Standards').replace('API IMPURITIES AND REFERENCE STANDARDS', 'API Impurities and Reference Standards').replace('API IMPURITIES', 'API Impurities'))}</Link>
                {product.mainProduct && typeof product.mainProduct === 'object' && (product.mainProduct.heading || product.mainProduct.name) && (
                  <>
                    <FiChevronRight className="text-slate-400 text-[14px] " />
                    <Link to={`/products-view/${product.mainProduct.p_link || product.mainProduct.slug}`} className="hover:text-[#1AA3B6] transition-colors">{product.mainProduct.heading || product.mainProduct.name}</Link>
                  </>
                )}
                <FiChevronRight className="text-slate-400 text-[14px]" />
                <span className="text-[#1AA3B6] font-semibold truncate max-w-[200px] sm:max-w-[400px]">{product.name?.split(';')[0]}</span>
              </div>

              <h1 className="font-extrabold text-heading text-center tracking-tight drop-shadow-sm text-xl md:text-2xl w-full">
                {product.name?.split(';')[0]}&nbsp;| CAS :&nbsp;{product.casNumber.split(';')[0]}
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area - Overlaps Banner */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20 -mt-24">

        {/* Mobile Image Card (Shows only on mobile, before grid) */}
        <div className="block lg:hidden mb-6">
          {renderImageCard()}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">

          {/* Left Column (Image, Pricing & Actions) */}
          <div className="lg:col-span-1 space-y-4 order-2 lg:order-1">

            {/* Image Card (Desktop only, hidden on mobile) */}
            <div className="hidden lg:block">
              {renderImageCard()}
            </div>

            {/* Pricing Section */}
            {!isIndianUser && (
              <div className="bg-gradient-to-b from-white to-[#F8FBFC] rounded-2xl shadow-lg border border-[#EAF2F4] p-4 relative overflow-hidden mt-6 ring-1 ring-black/5">
                <div className="absolute top-0 right-0 w-40 h-40 bg-[#1AA3B6] opacity-[0.05] rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                <div className="flex items-center gap-2.5 mb-3.5 relative z-10">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1AA3B6] to-[#0B7285] flex items-center justify-center text-white shadow-sm">
                    <FiDollarSign size={17} />
                  </div>
                  <h2 className="text-[17px] sm:text-[18px] font-extrabold text-heading tracking-tight">{t('productDetails.packSizesPricing')}</h2>
                </div>

                <div className="grid grid-cols-2 gap-2.5 relative z-10">
                  {(() => {
                    const normalizeSizeKey = (s = '') => String(s).toLowerCase().replace(/\s+/g, '');
                    const rawTiers = Array.isArray(product.pricingTiers)
                      ? product.pricingTiers.filter((item) => item?.size && String(item.size).trim())
                      : [];

                    if (rawTiers.length === 0) {
                      return ['25 mg', '50 mg', '100 mg', 'Custom Bulk'].map((unit) => ({
                        unit,
                        price: null,
                        highlight: false,
                        badge: null,
                      }));
                    }

                    const mapped = rawTiers.map((item) => {
                      const hasPrice =
                        item.price !== undefined &&
                        item.price !== null &&
                        item.price !== '' &&
                        !isNaN(Number(item.price)) &&
                        Number(item.price) > 0;

                      return {
                        unit: String(item.size).replace(/\s+/g, ' ').trim(),
                        price: hasPrice ? Number(item.price).toFixed(2) : null,
                        highlight: Boolean(item.isBestValue),
                        badge: item.isBestValue ? 'Best Value' : null,
                      };
                    });

                    const hasCustomBulk = mapped.some((t) => {
                      const k = normalizeSizeKey(t.unit);
                      return k === 'custombulk' || k === 'bulk' || k === 'custom';
                    });

                    if (!hasCustomBulk) {
                      mapped.push({
                        unit: 'Custom Bulk',
                        price: null,
                        highlight: false,
                        badge: null,
                      });
                    }

                    return mapped;
                  })().map((tier, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setQuoteFormType('checkout');
                        setQuoteFormData({ ...quoteFormData, message: t('productDetails.tierRequest', { unit: tier.unit, name: product.name?.split(';')[0], cas: product.casNumber }) });
                        setShowQuoteForm(true);
                      }}
                      className={`group rounded-xl px-2.5 py-2 flex flex-col items-center justify-center text-center gap-1 cursor-pointer transition-all duration-300 relative overflow-hidden ${tier.highlight ? 'border border-[#1AA3B6]/40 bg-[#1AA3B6]/[0.03] shadow-[0_2px_10px_rgba(26,163,182,0.06)] hover:bg-[#1AA3B6]/[0.07]' : 'border border-[#EAF2F4] bg-white hover:border-[#1AA3B6]/50 hover:shadow-md'}`}
                    >
                      {tier.highlight && (
                        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#1AA3B6] to-[#0B7285]"></div>
                      )}

                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-heading font-extrabold text-[14px] sm:text-[15px] leading-tight">{tier.unit}</span>
                        {tier.badge && (
                          <span className="bg-[#1AA3B6] text-white text-[8.5px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                            {tier.badge}
                          </span>
                        )}
                      </div>

                      {tier.price ? (
                        <div className="flex flex-col items-center">
                          <span className={`text-[17px] sm:text-[18px] font-black tracking-tight leading-tight ${tier.highlight ? 'text-[#1AA3B6]' : 'text-heading'}`}>
                            ${tier.price}
                          </span>
                          <span className="text-[9px] text-[#1AA3B6] font-bold opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-wider flex items-center gap-0.5">
                            checkout <FiChevronRight size={9} />
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] sm:text-[12px] font-bold text-[#0B7285] bg-[#E8F4F6] px-2.5 py-0.5 rounded-md border border-[#1AA3B6]/20 group-hover:bg-[#1AA3B6] group-hover:text-white transition-colors whitespace-nowrap inline-flex items-center gap-0.5">
                          Request Quote <FiChevronRight size={11} />
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Download Documents */}
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={downloadingDoc === 'msds'}
                  onClick={() => handleDownload('MSDS')}
                  className="flex-1 bg-[#E8F4F6] border border-[#1AA3B6] shadow-md hover:shadow-lg rounded-xl py-3 px-4 flex items-center justify-center gap-2 hover:bg-[#1AA3B6] hover:text-white transition-all group cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  {!user ? (
                    <FiLock size={16} className="text-[#0B7285] group-hover:text-white shrink-0" />
                  ) : (
                    <BsFileEarmarkText size={18} className="text-[#1AA3B6] group-hover:text-white shrink-0" />
                  )}
                  <span className="text-[#0B7285] font-bold text-[13px] group-hover:text-white">
                    {!user ? t('common.loginToDownloadMsds') : t('common.downloadMsds')}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={downloadingDoc === ((product.availability || 'In Stock').toLowerCase() === 'in stock' ? 'coa' : 'draft-coa')}
                  onClick={() => handleDownload((product.availability || 'In Stock').toLowerCase() === 'in stock' ? 'COA' : 'Draft COA')}
                  className="flex-1 bg-[#E8F4F6] border border-[#1AA3B6] shadow-md hover:shadow-lg rounded-xl py-3 px-4 flex items-center justify-center gap-2 hover:bg-[#1AA3B6] hover:text-white transition-all group cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  {!user ? (
                    <FiLock size={16} className="text-[#0B7285] group-hover:text-white shrink-0" />
                  ) : (
                    <TbCertificate size={18} className="text-[#1AA3B6] group-hover:text-white shrink-0" />
                  )}
                  <span className="text-[#0B7285] font-bold text-[13px] group-hover:text-white">
                    {!user
                      ? ((product.availability || 'In Stock').toLowerCase() === 'in stock' ? t('common.loginToDownloadCoa') : t('common.loginToDownloadDraftCoa'))
                      : ((product.availability || 'In Stock').toLowerCase() === 'in stock' ? t('common.downloadCoa') : t('common.downloadDraftCoa'))}
                  </span>
                </button>
              </div>

              {downloadNotice && (
                <div className="p-3.5 bg-amber-50/95 border border-amber-300 text-amber-900 rounded-xl text-xs sm:text-[13px] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-sm animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <FiInfo className="text-amber-600 shrink-0" size={17} />
                    <span className="font-medium leading-snug">{downloadNotice.type === 'warning' ? t('productDetails.loginForDocument', { document: translateContent(t, downloadNotice.docLabel) }) : translateContent(t, downloadNotice.message)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        setPendingDownload(downloadNotice.docLabel || 'Document');
                        setShowAuthAlert(true);
                        return;
                      }
                      const reqDoc = downloadNotice.docLabel || 'Document';
                      setDownloadNotice(null);
                      setQuoteFormType('quote');
                      setQuoteFormData(prev => ({
                        ...prev,
                        message: t('productDetails.pleaseProvideTheDocumentForCatNo', { reqDoc, name: product.name?.split(';')[0], catalogue: product.specifications?.catalogueNumber || product.catalogueNumber || 'N/A', cas: product.specifications?.casNumber || product.casNumber || 'N/A' })
                      }));
                      setShowQuoteForm(true);
                    }}
                    className="self-end sm:self-auto px-3.5 py-1.5 bg-[#0B7285] hover:bg-[#084553] text-white rounded-lg font-bold text-xs whitespace-nowrap cursor-pointer transition-colors shadow-2xs"
                  >
                    {!user ? t('productDetails.logIn') : t('common.requestDocBtn')}
                  </button>
                </div>
              )}
            </div>

            {/* Request a Quote / Action Card */}
            <div className="relative overflow-hidden rounded-2xl p-6 sm:p-7 shadow-[0_12px_32px_rgba(8,69,83,0.18)] border border-[#1AA3B6]/40 bg-gradient-to-br from-[#083344] via-[#0A4E5C] to-[#0B7285] text-white group">

              <div className="relative z-10">

                {/* Clear, High-Contrast Heading */}
                <h3 className="font-extrabold text-white text-xl sm:text-2xl tracking-tight leading-snug mb-2 drop-shadow-sm">
                  {t('productDetails.interestedInThisProduct')}
                </h3>

                {/* Subtitle with High Contrast */}
                <p className="text-[#E0F2F5] text-[14px] leading-relaxed mb-5 font-normal">
                  {t('productDetails.getCustomPricingVerifiedBatchAvailabilityCoa')}
                </p>

                {/* Premium Button */}
                <button
                  type="button"
                  onClick={() => {
                    setQuoteFormType('quote');
                    setShowQuoteForm(true);
                  }}
                  className="w-full py-3.5 px-6 rounded-xl font-extrabold text-[15px] text-[#083344] bg-white hover:bg-[#F0FDFE] active:scale-[0.98] transition-all duration-300 shadow-[0_6px_20px_rgba(0,0,0,0.18)] hover:shadow-[0_8px_25px_rgba(255,255,255,0.35)] hover:-translate-y-0.5 flex items-center justify-center gap-2.5 cursor-pointer group/btn"
                >
                  <FiSend size={16} className="text-[#0B7285] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                  <span>{t('productDetails.requestForQuote')}</span>
                </button>
              </div>
            </div>

            {/* Usage Note & Disclaimer (Left column for Indian users) */}
            {isIndianUser && renderUsageAndDisclaimer()}

            {/* Features Block (Two rows, 2 items per row) */}
            {/* <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-sm border border-[#EAF2F4] p-2 flex flex-col divide-y divide-slate-100">
              
              <div className="flex flex-row divide-x divide-slate-100">
                {[
                  { icon: <FiGlobe size={18} />, title: 'Global Compliance', desc: 'Meeting international regulatory standards' },
                  { icon: <BsShieldCheck size={18} />, title: 'Reliable Quality', desc: 'Strict quality control at every step' },
                ].map((feat, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 flex-1 w-1/2 hover:bg-background transition-colors rounded-xl">
                    <div className="w-9 h-9 rounded-full bg-[#084553] flex-shrink-0 flex items-center justify-center text-white border border-[#DDF8FB]">
                      {feat.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-heading text-[12px] mb-1">{feat.title}</h3>
                      <p className="text-[11px] text-slate-700 leading-tight pr-1">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div> */}

            {/* Row 2 */}
            {/* <div className="flex flex-row divide-x divide-slate-100">
                {[
                  { icon: <FiHeadphones size={18} />, title: 'Expert Support', desc: 'Technical assistance from our experts' },
                  { icon: <FiClock size={18} />, title: 'On-time Delivery', desc: 'Committed to reliable and secure delivery' },
                ].map((feat, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 flex-1 w-1/2 hover:bg-background transition-colors rounded-xl">
                    <div className="w-9 h-9 rounded-full bg-[#084553] flex-shrink-0 flex items-center justify-center text-white border border-[#DDF8FB]">
                      {feat.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-heading text-[12px] mb-1">{feat.title}</h3>
                      <p className="text-[11px] text-slate-700 leading-tight pr-1">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div> */}
          </div>

          {/* Right Column (Specifications & Details) */}
          <div className="lg:col-span-2 space-y-6 flex flex-col lg:block order-1 lg:order-2">

            {/* Technical Specifications Card */}
            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-[#EAF2F4] p-4">
              <div className="flex items-center mb-6 border-b border-[#EAF2F4]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#1AA3B6] flex items-center justify-center text-white shadow-sm mb-1">
                    <BsFileEarmarkText size={16} />
                  </div>
                  <h2 className="font-bold text-heading text-lg">{t('productDetails.technicalSpecifications')}</h2>
                </div>
              </div>

              <div className="flex flex-col gap-1 mt-2">
                {[
                  { icon: <LuBeaker size={16} />, label: t('productDetails.iupacName'), value: (product.iupacName && product.iupacName !== 'NA') ? product.iupacName : product.chemicalName || 'N/A' },
                  { icon: <BsFileEarmarkText size={16} />, label: t('products.catNo'), value: (product.catalogueNumber && product.catalogueNumber !== 'NA') ? product.catalogueNumber : 'N/A' },
                  { icon: <TbHexagon size={18} />, label: t('products.casNo'), value: product.casNumber || 'N/A' },
                  {
                    icon: <LuHexagon size={16} />, label: t('productDetails.alternateCas'), value: (() => {
                      const rawList = product.alternateCas || product.specifications?.alternateCas || product.similarProducts;
                      let items = [];
                      if (Array.isArray(rawList)) {
                        items = rawList.flatMap(item => typeof item === 'string' ? item.split(/[,;]+/) : [item]);
                      } else if (typeof rawList === 'string') {
                        items = rawList.split(/[,;]+/);
                      }
                      const valid = items
                        .map(item => String(item).trim())
                        .filter(item => item && item !== 'NA' && item !== 'N/A' && item !== '-' && item !== 'null' && item !== 'undefined');
                      return valid.length > 0 ? valid : 'NA';
                    })(), isSimilarProducts: true
                  },
                  { icon: <FiTag size={16} />, label: t('productDetails.synonyms'), value: product.synonyms || product.specifications?.synonyms || product.name },
                  { icon: <FiCommand size={16} />, label: t('products.molForm'), value: product.molecularFormula || 'NA' },
                  { icon: <FiLock size={16} />, label: t('compare.molWeight'), value: `${product.molecularWeight} g/mol` || 'NA' },
                  { icon: <FiCheckCircle size={16} />, label: t('productDetails.purityHplcGcLcms'), value: product.purity || '>98%', highlight: true },
                  { icon: <FiAperture size={16} />, label: t('products.appearance'), value: localizedField(t, product, 'appearance') || translateContent(t, 'White Powder') },
                  { icon: <BsSnow size={16} />, label: t('products.storage'), value: localizedField(t, product, 'storage') || translateContent(t, '2-8°C Refrigerator') },
                  { icon: <FiBox size={16} />, label: t('products.shipping'), value: localizedField(t, product, 'shippingConditions') || translateContent(t, 'Ambient') },
                  { icon: <FiGlobe size={16} />, label: t('productDetails.countryOfOrigin'), value: localizedField(t, product, 'countryOfOrigin') || translateContent(t, 'India') },

                ].map((spec, i) => (
                  <div key={i} className="p-1.5 flex flex-row items-center justify-start gap-1 sm:gap-3 group hover:bg-[#F8FAFC] transition-all duration-200 rounded-xl border border-transparent hover:border-[#EAF2F4] hover:shadow-sm -mx-2">
                    <div className="flex items-center gap-2 sm:gap-3 w-[45%] sm:w-[40%] shrink-0">
                      <div className="w-8 h-8 sm:w-9 sm:h-6 rounded-xl bg-background group-hover:bg-white flex items-center justify-center text-[#1AA3B6] shadow-sm shrink-0 transition-all">
                        {spec.icon}
                      </div>
                      <span className="text-[11px] sm:text-[15px] font-bold text-slate-800 tracking-wide">{spec.label}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-1 sm:-ml-24 shrink-0"></div>
                    <div className={`text-[12px] sm:text-[15px] font-semibold flex-1 min-w-0 text-left sm:pl-2 break-all sm:break-words ${spec.highlight ? 'text-[#1AA3B6] text-[13px] sm:text-[15px] bg-[#DDF8FB] px-2 sm:px-3 py-1 rounded-lg self-center border border-[#DDF8FB] shadow-sm inline-block' : 'text-heading'}`}>
                      {spec.isSimilarProducts && spec.value !== 'NA' ? (
                        <div className="flex flex-wrap gap-2">
                          {(Array.isArray(spec.value) ? spec.value : [spec.value]).map((simProd, idx, arr) => {
                            const trimmed = String(simProd).trim();
                            // Strip salt/formulation notes in brackets (e.g. "55290-66-9 (HCl salt)" -> "55290-66-9")
                            const withoutSalt = trimmed.replace(/\s*\([^)]*\)/g, '').trim();
                            const casMatch = withoutSalt.match(/\d{2,7}-\d{2}-\d/) || trimmed.match(/\d{2,7}-\d{2}-\d/);
                            const targetSlug = casMatch ? casMatch[0] : withoutSalt;
                            return (
                              <Link
                                key={idx}
                                to={`/products/${encodeURIComponent(targetSlug)}`}
                                className="text-[#1AA3B6] hover:underline"
                              >
                                {trimmed}{idx < arr.length - 1 ? ',' : ''}
                              </Link>
                            );
                          })}
                        </div>
                      ) : (
                        spec.value
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Product Description */}
            <div>
              {renderDescriptionAccordion()}
            </div>

            {/* Important Notes */}
            <div className="flex flex-col gap-4">

              {/* Regulatory Description */}
              <div className="bg-[#DDF8FB] border border-[#DDF8FB] rounded-2xl p-2 shadow-sm">
                <h3 className="text-[13px] font-bold text-[#1AA3B6] uppercase tracking-wider mb-2 flex items-center gap-2">
                  <BsShieldCheck size={16} /> {t('productDetails.analyticalDataIncluded')}
                </h3>
                <p className="text-[14px] text-body font-medium leading-relaxed">
                  {t('productDetails.glpPharmaStandardsProvides')} <span className="font-extrabold text-heading">{product.name?.split(';')[0]}</span> {t('productDetails.with1hNmrD2oExchangeMassHplc')}

                  <br />{t('productDetails.additionalDataLike13cNmr2dNmr')}
                </p>
              </div>

              {/* Usage Note & Disclaimer (Right column for non-Indian users) */}
              {!isIndianUser && renderUsageAndDisclaimer()}

            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="container mx-auto px-4 w-full xl:w-[95%] 2xl:w-[92%] max-w-[1500px] mt-16 mb-12">
          <div className="flex flex-col mb-8">
            <h2 className="font-extrabold text-heading flex items-center gap-2 text-2xl">
              <FiTag className="text-[#1AA3B6]" /> {t('productDetails.relatedProducts')}
            </h2>
            <p className="text-body mt-1 font-medium text-sm">{t('productDetails.relatedStandardsTitle')}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.map(rel => (
              <div
                key={rel._id}
                className="group bg-white rounded-2xl border border-[#EAF2F4] shadow-sm p-4 flex flex-col w-full mx-auto max-w-[380px]"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border-0 tracking-wider uppercase shadow-sm flex items-center gap-1.5 ${(rel.availability || 'In Stock').toLowerCase() === 'in stock' ? 'bg-[#1AA3B6] text-white' : 'bg-orange-50 text-orange-600 border border-orange-100'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${(rel.availability || 'In Stock').toLowerCase() === 'in stock' ? 'bg-white animate-pulse' : 'bg-orange-500'}`}></span>
                    {translateContent(t, rel.availability || 'In Stock')}
                  </span>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {/* Wishlist */}
                    <div className="relative flex items-center justify-center group/wishlist">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWishlist(rel);
                        }}
                        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md cursor-pointer ${isInWishlist(rel._id)
                          ? 'bg-rose-50 text-rose-500 border border-rose-200 shadow-sm'
                          : 'bg-[#E8F4F6] text-[#0B7285] border border-transparent hover:bg-rose-50 hover:text-rose-500'
                          }`}
                        title={isInWishlist(rel._id) ? t('wishlist.removeFromWishlist') : t('common.addToWishlist')}
                      >
                        <FiHeart size={15} className={isInWishlist(rel._id) ? "fill-rose-500" : ""} />
                      </button>
                      <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[#0f2333] text-white text-[10px] sm:text-[10.5px] font-semibold py-1.5 px-2.5 rounded-md opacity-0 group-hover/wishlist:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-50 shadow-md leading-none">
                        {isInWishlist(rel._id) ? t('wishlist.inWishlist') : t('common.addToWishlist')}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0f2333] rotate-45"></div>
                      </span>
                    </div>

                    {/* Share */}
                    <ProductShareButton product={rel} className="flex items-center justify-center" />

                    {/* WhatsApp */}
                    <div className="relative flex items-center justify-center group/whatsapp">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const url = `${window.location.origin}/products/${rel.slug}`;
                          const text = t('productDetails.glpPharmaProductDetailsProductCatNo', { name: rel.name?.split(';')[0] || 'N/A', catalogue: rel.specifications?.catalogueNumber || rel.catalogueNumber || 'N/A', cas: rel.specifications?.casNumber || rel.casNumber || 'N/A', formula: rel.specifications?.molecularFormula || rel.molecularFormula || 'N/A', weight: rel.specifications?.molecularWeight || rel.molecularWeight || 'N/A', category: translateContent(t, (rel.category?.categoryName || rel.category || 'N/A').replace('API IMPURITIES & REFERENCE STANDARDS', 'API Impurities & Reference Standards')), family: rel.mainProduct?.heading || rel.mainProduct?.name || 'N/A', availability: translateContent(t, rel.availability || 'In Stock'), url });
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
                          if (compareItems.some(item => item._id === rel._id)) {
                            removeFromCompare(rel._id);
                          } else {
                            addToCompare(rel);
                          }
                        }}
                        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg border border-transparent transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md cursor-pointer ${compareItems.some(item => item._id === rel._id) ? 'bg-[#1AA3B6] text-white' : 'bg-[#E8F4F6] text-[#0B7285] hover:bg-[#1AA3B6] hover:text-white'}`}
                      >
                        <LuPanelRightDashed size={15} />
                      </button>
                      <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[#0f2333] text-white text-[10.5px] font-semibold py-1.5 px-2.5 rounded-md opacity-0 group-hover/compare:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-50 shadow-md leading-none">
                        {compareItems.some(item => item._id === rel._id) ? t('productDetails.removeFromCompare2') : t('productDetails.addToCompare2')}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0f2333] rotate-45"></div>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Image Area */}
                <div className="relative w-full aspect-square max-h-[200px] mx-auto flex items-center justify-center group/img">
                  <Link to={`/products/${rel.slug}`} className="w-full h-full flex items-center justify-center">
                    {rel.image ? (
                      <img
                        src={rel.image}
                        alt={rel.name?.split(';')[0]}
                        draggable="false"
                        className="w-full h-full object-contain mix-blend-multiply drop-shadow-sm group-hover/img:scale-105 transition-transform duration-500 select-none pointer-events-none"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50/80 rounded-xl border border-dashed border-slate-200 text-slate-300 p-4">
                        <FaFlask size={28} className="text-slate-300 mb-1" />
                        <span className="text-[10px] font-semibold text-slate-400">{t('productDetails.noImage')}</span>
                      </div>
                    )}
                  </Link>
                </div>

                <div className="text-center mb-1 select-text cursor-text">
                  <Link to={`/products/${rel.slug}`}>
                    <h3 className="font-extrabold text-heading text-[15px] leading-snug min-h-[40px] flex items-center justify-center line-clamp-2 transition-colors hover:text-[#1AA3B6] select-text cursor-text">
                      {rel.name?.split(';')[0]}
                    </h3>
                  </Link>
                </div>
                <div className="border border-[#EAF2F4] rounded-[12px] overflow-hidden mb-2 select-text cursor-text">
                  {/* row 0 */}
                  <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FiTag className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productDetails.catNo')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{rel.specifications?.catalogueNumber || rel.catalogueNumber || 'N/A'}</span>
                  </div>
                  {/* row 1 */}
                  <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FaFlask className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productDetails.casNumber')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{rel.specifications?.casNumber || rel.casNumber || 'N/A'}</span>
                  </div>
                  {/* row 2 */}
                  <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FiTag className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productDetails.molFormula')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left uppercase w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{rel.specifications?.molecularFormula || rel.molecularFormula || 'N/A'}</span>
                  </div>
                  {/* row 3 */}
                  <div className="flex items-center p-1.5 text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                    <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                      <FaBalanceScale className="text-[#0B7285] text-[13px] shrink-0" />
                      <span>{t('productDetails.molWeight')}</span>
                    </div>
                    <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                    <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">{rel.specifications?.molecularWeight || rel.molecularWeight || 'N/A'}</span>
                  </div>
                </div>
                <div className="mt-auto pt-2 flex gap-3">
                  <Link
                    to={`/products/${rel.slug}`}
                    className="w-full flex items-center justify-center gap-2 border border-[#1AA3B6] text-[#1AA3B6] font-bold py-2 rounded-xl hover:bg-[#DDF8FB] transition-colors text-[14px]"
                  >
                    <FiInfo size={14} /> {t('productDetails.moreInfo')}
                  </Link>
                  <button
                    onClick={() => addToCart(rel)}
                    className="w-full flex items-center justify-center gap-1.5 bg-[#0B7285] text-white font-bold py-2 rounded-[10px] hover:bg-[#095c6b] transition-colors text-[14px]"
                  >
                    {cartItems.some(item => item.id === rel._id || item._id === rel._id) ? (
                      <>
                        <FiCheckCircle className="text-sm" /> {t('wishlist.addedToRfq')}
                      </>
                    ) : (
                      <>
                        <FiShoppingCart className="text-sm" /> {t('compare.addToRfq')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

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
      )}

      {/* Search Terms Section */}
      <div className="container mx-auto px-4 w-full xl:w-[95%] 2xl:w-[92%] max-w-[1500px] mt-4 ">
        <div className="bg-white rounded-2xl shadow-sm border border-border p-6 md:p-8">
          <h2 className="font-extrabold text-heading flex items-center gap-2 text-xl md:text-2xl">
            <FiCommand className="text-[#1AA3B6]" /> {t('productDetails.productApplicationsRegulatorySearchTerms')}
          </h2>
          <p className="mb-6 mt-3 text-body font-medium text-sm">
            {t('productDetails.usefulProductSupplierAndRegulatorySearchTerms')}
          </p>

          <div className="flex flex-wrap items-center gap-y-2.5">
            {(() => {
              const nameParts = (product.name || '').split(';');
              const nameBase = nameParts[0]?.trim();
              const nameSynonyms = nameParts.slice(1).map(s => s.trim()).filter(Boolean);

              const rawCas = product.specifications?.casNumber || product.casNumber;
              const casBase = rawCas && !['N/A', 'NA', '-', 'TBD', '', 'NOT APPLICABLE'].includes(rawCas.toUpperCase().trim()) ? rawCas : '';

              let rawSynonyms = product.synonyms || product.specifications?.synonyms || '';
              let synonymsList = [];
              if (Array.isArray(rawSynonyms)) {
                synonymsList = rawSynonyms.map(s => String(s).trim());
              } else if (typeof rawSynonyms === 'string') {
                synonymsList = rawSynonyms.split(',').map(s => s.trim());
              }

              if (nameSynonyms.length > 0) {
                synonymsList = [...synonymsList, ...nameSynonyms];
              }

              synonymsList = [...new Set(synonymsList.filter(s => s && !['N/A', 'NA', '-', 'TBD'].includes(s.toUpperCase())))];

              const terms = [];

              if (casBase) {
                [
                  t('productDetails.buyHighQualityCas', { cas: casBase }),
                  t('productDetails.purchaseCas', { cas: casBase }),
                  t('productDetails.casSuppliers', { cas: casBase }),
                  t('productDetails.casManufacturers', { cas: casBase }),
                  t('productDetails.casPrice', { cas: casBase }),
                  t('productDetails.orderCas', { cas: casBase }),
                  t('productDetails.enquireCas', { cas: casBase }),
                  t('productDetails.casCost', { cas: casBase }),
                  t('productDetails.casSupplier', { cas: casBase }),
                  t('productDetails.casDistributor', { cas: casBase }),
                  t('productDetails.casForMethodValidation', { cas: casBase }),
                  t('productDetails.casForAndaFiling', { cas: casBase }),
                  t('productDetails.casForForcedDegradationStudies', { cas: casBase }),
                  t('productDetails.casIdentificationStandards', { cas: casBase }),
                  t('productDetails.casForDmfFiling', { cas: casBase }),
                  t('productDetails.casReferenceStandard', { cas: casBase })
                ].forEach(t => terms.push(t));
              }

              if (nameBase) {
                [
                  t('productDetails.buyHighQuality', { name: nameBase }),
                  t('productDetails.purchase', { name: nameBase }),
                  t('productDetails.suppliers', { name: nameBase }),
                  t('productDetails.manufacturers', { name: nameBase }),
                  t('productDetails.price', { name: nameBase }),
                  t('productDetails.order', { name: nameBase }),
                  t('productDetails.enquire', { name: nameBase }),
                  t('productDetails.cost', { name: nameBase }),
                  t('productDetails.supplier', { name: nameBase }),
                  t('productDetails.distributor', { name: nameBase }),
                  t('productDetails.forMethodValidation', { name: nameBase }),
                  t('productDetails.forAndaFiling', { name: nameBase }),
                  t('productDetails.forForcedDegradationStudies', { name: nameBase }),
                  t('productDetails.identificationStandards', { name: nameBase }),
                  t('productDetails.forDmfFiling', { name: nameBase }),
                  t('productDetails.referenceStandard', { name: nameBase })
                ].forEach(t => terms.push(t));
              }

              if (synonymsList.length > 0) {
                synonymsList.forEach(syn => {
                  [
                    t('productDetails.buyHighQuality', { name: syn }),
                    t('productDetails.purchase', { name: syn }),
                    t('productDetails.suppliers', { name: syn }),
                    t('productDetails.manufacturers', { name: syn }),
                    t('productDetails.price', { name: syn }),
                    t('productDetails.order', { name: syn }),
                    t('productDetails.enquire', { name: syn }),
                    t('productDetails.cost', { name: syn }),
                    t('productDetails.supplier', { name: syn }),
                    t('productDetails.distributor', { name: syn }),
                    t('productDetails.forMethodValidation', { name: syn }),
                    t('productDetails.forAndaFiling', { name: syn }),
                    t('productDetails.forForcedDegradationStudies', { name: syn }),
                    t('productDetails.identificationStandards', { name: syn }),
                    t('productDetails.referenceStandard', { name: syn })
                  ].forEach(t => terms.push(t));
                });
              }

              return terms.map((term, i) => (
                <div key={i} className="flex items-center">
                  <h1 className="text-[12px] font-bold text-[#5B7280] hover:text-[#1AA3B6] transition-colors cursor-default leading-tight">
                    {term}
                  </h1>
                  {i < terms.length - 1 && (
                    <span className="text-[#D9E8EC] mx-2.5 select-none font-light">|</span>
                  )}
                </div>
              ));
            })()}
          </div>
        </div>
      </div>

      <RecentlyViewed currentProductId={product?._id} />

      {/* Premium Auth Alert Modal */}
      <AnimatePresence>
        {showAuthAlert && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthAlert(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EAF2F4]"
            >
              {/* Top Accent */}
              <div className="h-2 w-full bg-gradient-to-r from-primary to-[#0B7285]"></div>

              <div className="p-8">
                <div className="w-16 h-16 bg-[#F0F7F9] text-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-primary/10">
                  <FiLock size={28} />
                </div>

                <h3 className="font-extrabold text-heading text-center mb-3 tracking-tight text-2xl">{t('productDetails.authRequired')}</h3>
                <p className="text-body text-center mb-8 font-medium">
                  {t('productDetails.pleaseLogInOrCreateAnAccount')} <span className="font-bold text-heading">{translateContent(t, pendingDownload)}</span>.
                </p>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)}
                    className="w-full py-3.5 bg-primary hover:bg-[#0B7285] text-white rounded-xl font-bold shadow-md transition-all duration-300 cursor-pointer"
                  >
                    {t('productDetails.logInToDownload')}
                  </button>
                  <button
                    onClick={() => navigate(`/register?redirect=${encodeURIComponent(window.location.pathname)}`)}
                    className="w-full py-3.5 bg-[#F0F7F9] hover:bg-[#EAF2F4] text-primary rounded-xl font-bold transition-all duration-300 border border-[#EAF2F4] cursor-pointer"
                  >
                    {t('productDetails.createAnAccount')}
                  </button>
                </div>
              </div>

              <button
                onClick={() => setShowAuthAlert(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-heading transition-colors"
              >
                <FiX size={24} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quote Form Modal */}
      <AnimatePresence>
        {showQuoteForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowQuoteForm(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-y-auto max-h-[90vh] border border-[#EAF2F4] m-2 sm:m-0"
            >
              {/* Top Accent */}
              <div className="h-2 w-full bg-gradient-to-r from-primary to-[#0B7285] sticky top-0 z-10"></div>

              <div className="flex items-center justify-between p-4 sm:p-[24px_30px] border-b border-[#D9E8EC] sticky top-2 bg-white z-10">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <FiClipboard className="text-[22px] sm:text-[26px] text-[#1AA3B6] shrink-0" strokeWidth={1.5} />
                  <div>
                    <h2 className="text-[#12344D] text-[16px] sm:text-[18px] font-[750]">
                      {quoteFormType === 'checkout' ? t('productDetails.checkoutRequest') : t('cart.getQuoteTitle')}
                    </h2>
                    <p className="text-slate-700 text-[12px] sm:text-[13px] mt-0.5">{t('productDetails.fillDetailsFor')} <span className="font-bold">{product.name}</span>.</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowQuoteForm(false)}
                  className="text-slate-400 hover:text-[#12344D] transition-colors bg-slate-100 hover:bg-slate-200 p-1.5 sm:p-2 rounded-full shrink-0"
                >
                  <FiX size={18} />
                </button>
              </div>

              <form className="p-4 sm:p-[25px_30px]" onSubmit={handleQuoteSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[18px]">
                  <div>
                    <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                      {t('cart.fullName')} <span className="text-[#e04545]">*</span>
                    </label>
                    <input name="customerName" value={quoteFormData.customerName} onChange={handleQuoteChange} type="text" placeholder={t('productDetails.enterFullName')} className="w-full h-[44px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] px-[14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10 placeholder:text-[#5B7280]" required />
                  </div>
                  <div>
                    <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                      {t('cart.company')} <span className="text-[#e04545]">*</span>
                    </label>
                    <input name="companyName" value={quoteFormData.companyName} onChange={handleQuoteChange} type="text" placeholder={t('productDetails.enterCompany')} className="w-full h-[44px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] px-[14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10 placeholder:text-[#5B7280]" required />
                  </div>
                  <div>
                    <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                      {t('cart.email')} <span className="text-[#e04545]">*</span>
                    </label>
                    <input name="email" value={quoteFormData.email} onChange={handleQuoteChange} type="email" placeholder={t('productDetails.enterEmail')} className="w-full h-[44px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] px-[14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10 placeholder:text-[#5B7280]" required />
                    <p className="text-[11px] text-slate-700 mt-1.5 ml-1">{t('productDetails.validEmailNotice')}</p>
                  </div>
                  <div>
                    <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                      {t('cart.phone')} <span className="text-[#e04545]">*</span>
                    </label>
                    <input name="phone" value={quoteFormData.phone} onChange={handleQuoteChange} type="tel" placeholder={t('productDetails.enterPhone')} className="w-full h-[44px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] px-[14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10 placeholder:text-[#5B7280]" required />
                    <p className="text-[11px] text-slate-700 mt-1.5 ml-1">{t('productDetails.countryCodeNotice')}</p>
                  </div>
                  <div className="relative z-50">
                    <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                      {t('cart.country')} <span className="text-[#e04545]">*</span>
                    </label>
                    <CountryAutocomplete
                      name="country"
                      value={quoteFormData.country}
                      onChange={handleQuoteChange}
                      className="w-full h-[44px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] px-[14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10"
                      required={true}
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                      {t('cart.yourRole')}
                    </label>
                    <div className="relative">
                      <select name="role" value={quoteFormData.role} onChange={handleQuoteChange} className="w-full h-[44px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] px-[14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10 appearance-none cursor-pointer">
                        <option value="" disabled className="text-[#5B7280]">{t('productDetails.selectRole')}</option>
                        <option value="researcher">{t('productDetails.roleResearcher')}</option>
                        <option value="purchasing">{t('productDetails.rolePurchasing')}</option>
                      </select>
                      <FiChevronDown className="absolute right-[12px] top-1/2 -translate-y-1/2 text-[#5B7280] pointer-events-none" />
                    </div>
                  </div>
                  {quoteFormType === 'checkout' && (
                    <div className="sm:col-span-2">
                      <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                        {t('productDetails.poNumberRefNumber')} <span className="text-[#e04545]">*</span>
                      </label>
                      <input name="poNumber" value={quoteFormData.poNumber || ''} onChange={handleQuoteChange} type="text" placeholder={t('productDetails.enterPoNumber')} className="w-full h-[44px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] px-[14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10 placeholder:text-[#5B7280]" required={quoteFormType === 'checkout'} />
                    </div>
                  )}
                </div>

                <div className="mt-[18px]">
                  <label className="block text-[#12344D] text-[12.5px] font-[700] mb-1.5">
                    {t('cart.requirement')} <span className="text-[#e04545]">*</span>
                  </label>
                  <textarea
                    name="message"
                    value={quoteFormData.message}
                    onChange={handleQuoteChange}
                    placeholder={t('productDetails.requirementDetails')}
                    className="w-full min-h-[90px] bg-white border border-[#D9E8EC] rounded-[6px] text-[13.5px] p-[12px_14px] outline-none transition-colors focus:border-[#1AA3B6]/70 focus:ring-[3px] focus:ring-[#1AA3B6]/10 placeholder:text-[#5B7280] resize-y"
                    required
                  />
                </div>

                <div className="mt-[20px] bg-[#E8F4F6] border border-[#D9E8EC] rounded-[8px] p-[16px] relative overflow-hidden">
                  <svg className="absolute -right-4 -bottom-4 w-[100px] h-[100px] text-[#1AA3B6]/[0.05] pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 3h6v6l4 10H5l4-10V3z" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9 14h6" strokeLinecap="round" />
                  </svg>

                  <div className="relative z-10">
                    <span className="text-[#12344D] text-[12.5px] font-[750] flex items-center gap-1.5 mb-2.5">
                      <span className="text-[#1AA3B6] text-[14px]">›</span> {t('productDetails.productInInquiry')}
                    </span>
                    <ul className="text-slate-700 text-[12px] font-medium leading-[1.6] space-y-1 list-disc pl-[20px]">
                      <li>
                        {product.name?.split(';')[0]} (CAS: {product.casNumber || 'N/A'})
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-[18px] mb-[20px] text-slate-700 text-[11.5px] font-medium">
                  <FiLock className="text-[#9ABAC0] shrink-0" />
                  {t(quoteFormType === 'checkout' ? 'productDetails.secureCheckout' : 'cart.secureNotice')}
                </div>

                <button disabled={isSubmittingQuote} type="submit" className="flex items-center justify-center w-full h-[46px] bg-[#1AA3B6] text-white text-[15px] font-bold rounded-[6px] border-0 cursor-pointer transition-all hover:bg-[#0B7285] shadow-[0_6px_15px_rgba(26,163,182,0.25)] hover:-translate-y-px disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none">
                  <FiSend className="mr-[8px]" />
                  {quoteFormType === 'checkout'
                    ? (isSubmittingQuote ? t('productDetails.processingCheckout') : t('productDetails.proceedToCheckout'))
                    : (isSubmittingQuote ? t('cart.sendingInquiry') : t('cart.sendInquiry'))}
                </button>

                {quoteSubmitStatus && (
                  <div className={`mt-5 p-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 ${quoteSubmitStatus.type === 'success' ? 'bg-[#084553] text-white border border-[#DDF8FB]' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                    {translateContent(t, quoteSubmitStatus.message)}
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {showImageZoom && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-10">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowImageZoom(false)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm cursor-zoom-out"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EAF2F4] flex flex-col"
              style={{ maxHeight: '90vh' }}
            >
              <div className="absolute top-4 right-4 z-10">
                <button
                  onClick={() => setShowImageZoom(false)}
                  className="bg-white/80 hover:bg-white text-slate-800 p-2.5 rounded-full shadow-md transition-colors backdrop-blur-md"
                >
                  <FiX size={24} />
                </button>
              </div>
              <div className="flex-1 flex items-center justify-center p-8 md:p-12 overflow-auto bg-[url('data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M20 3L37.32 13V33L20 43L2.68 33V13L20 3Z\' fill=\'none\' stroke=\'%23e2e8f0\' stroke-width=\'0.5\'/%3E%3C/svg%3E')]">
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.name?.split(';')[0]}
                    className="w-full h-auto max-h-[75vh] object-contain drop-shadow-2xl mix-blend-multiply"
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
