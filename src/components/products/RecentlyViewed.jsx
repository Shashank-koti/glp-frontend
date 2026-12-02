import { translateContent } from '../../i18n/content';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiEye, FiShoppingCart, FiCheckCircle, FiHeart } from 'react-icons/fi';
import { FaWhatsapp, FaFlask } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import ProductShareButton from '../common/ProductShareButton';

export default function RecentlyViewed({ currentProductId }) {
  const { t } = useTranslation();
  const [recentProducts, setRecentProducts] = useState([]);
  const { addToCart, cartItems } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const loadRecentlyViewed = () => {
    try {
      const stored = localStorage.getItem('recentlyViewed');
      if (stored) {
        let parsed = JSON.parse(stored);
        // Filter out the current product if we are on a product details page
        if (currentProductId) {
          parsed = parsed.filter(p => p._id !== currentProductId);
        }
        setRecentProducts(parsed);
      }
    } catch (e) {
      console.error('Failed to load recently viewed products', e);
    }
  };

  useEffect(() => {
    loadRecentlyViewed();

    // Listen for changes from other tabs or from the current tab
    window.addEventListener('storage', loadRecentlyViewed);
    window.addEventListener('recentlyViewedUpdated', loadRecentlyViewed);

    return () => {
      window.removeEventListener('storage', loadRecentlyViewed);
      window.removeEventListener('recentlyViewedUpdated', loadRecentlyViewed);
    };
  }, [currentProductId]);

  if (recentProducts.length === 0) return null;

  return (
    <div className="container mx-auto px-4 w-full xl:w-[95%] 2xl:w-[92%] max-w-[1500px] mt-16 mb-12">
      <div className="flex flex-col mb-8">
        <h2 className="font-extrabold text-heading flex items-center gap-2 text-2xl">
          <FiEye className="text-[#1AA3B6]" /> {t('recentlyViewed.title') || 'Recently Viewed'}
        </h2>
        <p className="text-body mt-1 font-medium text-sm">{t('recentlyViewed.subtitle') || 'Pick up right where you left off.'}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {recentProducts.slice(0, 5).map(product => (
          <div
            key={product._id}
            className="group bg-white rounded-2xl border border-[#D9E8EC] shadow-[0_10px_30px_rgba(26,163,182,0.03)] hover:shadow-[0_15px_40px_rgba(26,163,182,0.08)] hover:border-[#1AA3B6]/20 transition-all duration-300 p-4 flex flex-col"
          >
            <div className="flex justify-between items-start mb-3">
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border-0 tracking-wider uppercase shadow-sm flex items-center gap-1.5 ${(product.availability || 'In Stock').toLowerCase() === 'in stock' ? 'bg-[#1AA3B6] text-white' : 'bg-orange-50 text-orange-600 border border-orange-100'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${(product.availability || 'In Stock').toLowerCase() === 'in stock' ? 'bg-white animate-pulse' : 'bg-orange-500'}`}></span>
                {translateContent(t, product.availability || 'In Stock')}
              </span>
              <div className="flex items-center gap-2">
                <div className="relative group/wishlist">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className={`p-1.5 rounded-md transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md ${isInWishlist(product._id)
                      ? 'bg-rose-50 text-rose-500 border border-rose-200 shadow-sm'
                      : 'bg-[#E8F4F6] text-[#0B7285] hover:bg-rose-50 hover:text-rose-500'
                      }`}
                    title={isInWishlist(product._id) ? t('wishlist.removeFromWishlist') : t('common.addToWishlist')}
                  >
                    <FiHeart size={16} className={isInWishlist(product._id) ? "fill-rose-500" : ""} />
                  </button>
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#12344D] text-white text-[10px] font-bold py-1 px-2 rounded opacity-0 group-hover/wishlist:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50 shadow-sm">
                    {isInWishlist(product._id) ? t('wishlist.inWishlist') : t('common.addToWishlist')}
                    <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#12344D] rotate-45"></div>
                  </span>
                </div>
                <ProductShareButton product={product} />
                <div className="relative group/whatsapp">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const url = `${window.location.origin}/products/${product.slug}`;
                      const text = t('productDetails.glpPharmaProductDetailsProductCatNo', { name: product.name?.split(';')[0] || 'N/A', catalogue: product.specifications?.catalogueNumber || product.catalogueNumber || 'N/A', cas: product.specifications?.casNumber || product.casNumber || 'N/A', formula: product.specifications?.molecularFormula || product.molecularFormula || 'N/A', weight: product.specifications?.molecularWeight || product.molecularWeight || 'N/A', category: translateContent(t, (product.category?.categoryName || product.category || 'N/A').replace('API IMPURITIES & REFERENCE STANDARDS', 'API Impurities & Reference Standards')), family: product.mainProduct?.heading || product.mainProduct?.name || 'N/A', availability: translateContent(t, product.availability || 'In Stock'), url });
                      window.open(`https://wa.me/917093019389?text=${encodeURIComponent(text)}`, '_blank');
                    }}
                    className="p-1.5 rounded-md transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white"
                  >
                    <FaWhatsapp size={16} />
                  </button>
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#12344D] text-white text-[10px] font-bold py-1 px-2 rounded opacity-0 group-hover/whatsapp:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50 shadow-sm">
                    {t('productDetails.whatsAppEnquiry')}
                    <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#12344D] rotate-45"></div>
                  </span>
                </div>
              </div>
            </div>

            {/* Image Area */}
            <div className="relative w-full aspect-square max-h-[220px] mx-auto flex items-center justify-center p-2">
              <Link to={`/products/${product.slug}`} className="w-full h-full flex items-center justify-center">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    draggable="false"
                    className="w-full h-full object-contain mix-blend-multiply drop-shadow-sm group-hover:scale-105 transition-transform duration-500 select-none pointer-events-none"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50/80 rounded-xl border border-dashed border-slate-200 text-slate-300 p-4">
                    <FaFlask size={28} className="text-slate-300 mb-1" />
                    <span className="text-[10px] font-semibold text-slate-400">{t('home.newProducts.structurePending')}</span>
                  </div>
                )}
              </Link>
            </div>

            <div className="text-center mb-1 select-text cursor-text">
              <Link to={`/products/${product.slug}`}>
                <h3 className="font-extrabold text-heading text-[14px] leading-snug line-clamp-2 transition-colors hover:text-[#1AA3B6] select-text cursor-text">
                  {product.name?.split(';')[0]}
                </h3>
              </Link>
            </div>

            <div className="border border-[#EAF2F4] rounded-[12px] overflow-hidden mb-2 select-text cursor-text">
              {/* row 0 */}
              <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[11px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                  <span className="truncate">{t('productsView.catNo')}</span>
                </div>
                <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                  {product.specifications?.catalogueNumber || product.catalogueNumber || 'N/A'}
                </span>
              </div>
              {/* row 1 */}
              <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[11px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                  <span className="truncate">{t('productsView.casNumber')}</span>
                </div>
                <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                  {product.casNumber || product.specifications?.casNumber || 'N/A'}
                </span>
              </div>
              {/* row 2 */}
              <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[11px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                  <span className="truncate">{t('productsView.molFormula')}</span>
                </div>
                <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                <span className="font-semibold text-heading text-left uppercase w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                  {product.molecularFormula || 'N/A'}
                </span>
              </div>
              {/* row 3 */}
              <div className="flex items-center p-1.5 text-[11px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                  <span className="truncate">{t('productsView.molWeight')}</span>
                </div>
                <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                  {product.molecularWeight || 'N/A'}
                </span>
              </div>
            </div>

            <div className="mt-auto flex gap-2">
              <Link
                to={`/products/${product.slug}`}
                className="flex-1 flex items-center justify-center gap-1 border border-[#0B7285] text-[#0B7285] font-bold py-2 rounded-xl hover:bg-[#F8FBFC] transition-colors text-[12.5px]"
              >
                {t('recentlyViewed.viewProduct') || 'More Info'}
              </Link>
              <button
                onClick={() => addToCart(product)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-[#0B7285] text-white font-bold py-2 rounded-xl hover:bg-[#095c6b] transition-colors text-[12.5px]"
              >
                {cartItems.some(item => item.id === product._id || item._id === product._id) ? (
                  <>
                    <FiCheckCircle className="text-[14px]" /> {t('recentlyViewed.added') || 'Added'}
                  </>
                ) : (
                  <>
                    <FiShoppingCart className="text-[14px]" /> {t('recentlyViewed.addToRfq') || 'Add to RFQ'}
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
