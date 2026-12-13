import { translateContent } from '../../i18n/content';
import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import 'swiper/css';
import 'swiper/css/navigation';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../api/apiClient';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import ProductShareButton from '../common/ProductShareButton';
import { FiStar, FiInfo, FiCheck, FiShoppingCart, FiTag, FiLoader, FiHeart } from 'react-icons/fi';
import { FaFlask, FaBalanceScale, FaWhatsapp } from 'react-icons/fa';
import { LuPanelRightDashed } from 'react-icons/lu';

export default function NewlySynthesizedProducts() {
  const { t } = useTranslation();
  const { addToCart, cartItems } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCompare, removeFromCompare, compareItems } = useCompare();
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewlySynthesized = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/products/special/latest?limit=20`);
        const list = res.data?.success && Array.isArray(res.data.data) ? res.data.data : [];
        // Guard: ensure subproduct shape (slug/specifications); fallback cleanly if older backend returns parent APIs
        if (list.length > 0 && (list[0].specifications || list[0].casNumber || list[0].catalogueNumber)) {
          setProducts(list);
        } else {
          const fallbackRes = await axios.get(`${API_BASE_URL}/products?sort=-viewsCount&limit=8`);
          if (fallbackRes.data?.success) {
            setProducts(fallbackRes.data.data || []);
          }
        }
      } catch (err) {
        console.error("Error fetching newly synthesized products:", err);
        try {
          const fallbackRes = await axios.get(`${API_BASE_URL}/products?sort=-viewsCount&limit=8`);
          if (fallbackRes.data?.success) {
            setProducts(fallbackRes.data.data || []);
          }
        } catch (_) {}
      } finally {
        setLoading(false);
      }
    };
    fetchNewlySynthesized();
  }, []);

  return (
    <section className="py-8 sm:py-10 lg:py-12 bg-background relative overflow-hidden">
      <div className="w-full xl:w-[95%] 2xl:w-[100%] max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <span className="text-primary font-semibold tracking-wider uppercase mb-2 text-sm">{t('home.newProducts.latestInnovations')}</span>
          <h2 className="font-bold text-[#0a192f] text-center relative text-3xl md:text-4xl">
            {t('home.newProducts.title')}
          </h2>
        </div>

        <div className="relative px-4 md:px-10">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <FiLoader className="animate-spin text-primary" size={32} />
            </div>
          ) : products.length > 0 ? (
            <Swiper
              modules={[Navigation, Autoplay]}
              spaceBetween={30}
              slidesPerView={1}
              loop={products.length > 4}
              navigation={{ prevEl, nextEl }}
              autoplay={{ delay: 3500, disableOnInteraction: false }}
              noSwiping={true}
              noSwipingClass="swiper-no-swiping"
              breakpoints={{
                640: { slidesPerView: 2 },
                768: { slidesPerView: 3 },
                1024: { slidesPerView: 4 },
                1280: { slidesPerView: 4 },
              }}
              className="!pb-10 !pt-12 -mt-8"
            >
              {products.map((product, index) => (
                <SwiperSlide key={index} className="h-auto pb-4">
                  <div className="w-full flex-none flex flex-col bg-white rounded-[20px] border border-[#EAF2F4] shadow-sm p-4 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1.5 transition-all duration-300 h-full group/card">
                    {/* Top Labels */}
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border-0 tracking-wide shadow-sm flex items-center gap-1.5 ${(product.availability || 'In Stock').toLowerCase() === 'in stock' ? 'bg-[#1AA3B6] text-white' : 'bg-orange-50 text-orange-600 border border-orange-100'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${(product.availability || 'In Stock').toLowerCase() === 'in stock' ? 'bg-white animate-pulse' : 'bg-orange-500'}`}></span>
                        {translateContent(t, product.availability || 'In Stock')}
                      </span>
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
                            className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md cursor-pointer ${
                              isInWishlist(product._id)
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
                            className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg border border-transparent transition-all duration-300 active:scale-90 hover:scale-110 hover:shadow-md cursor-pointer ${
                              compareItems.some(item => item._id === product._id)
                                ? 'bg-[#1AA3B6] text-white shadow-sm'
                                : 'bg-[#E8F4F6] text-[#0B7285] hover:bg-[#1AA3B6] hover:text-white'
                            }`}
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

                    {/* Image Area */}
                    <div className="relative w-full aspect-square max-h-[250px] mx-auto flex items-center justify-center group/img">
                      <Link to={`/products/${product.slug}`} className="w-full h-full flex items-center justify-center">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            draggable="false"
                            className="w-full h-full object-contain mix-blend-multiply drop-shadow-sm group-hover/card:scale-110 transition-transform duration-500 select-none pointer-events-none"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50/80 rounded-xl border border-dashed border-slate-200 text-slate-300 p-4">
                            <FaFlask size={32} className="text-slate-300 mb-1" />
                            <span className="text-[11px] font-semibold text-slate-400">{t('home.newProducts.structurePending')}</span>
                          </div>
                        )}
                      </Link>
                    </div>

                    {/* Title */}
                    <div
                      className="text-center mb-1 swiper-no-swiping select-text cursor-text"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                    >
                      <h3 className="font-bold text-[#1AA3B6] text-[15px] leading-snug min-h-[40px] flex items-center justify-center line-clamp-2 hover:text-heading select-text cursor-text">
                        {product.name?.split(';')[0]}
                      </h3>
                    </div>

                    {/* Details Table */}
                    <div
                      className="border border-[#EAF2F4] rounded-[12px] overflow-hidden mb-2 mt-auto swiper-no-swiping select-text cursor-text"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                    >
                      {/* row 0 */}
                      <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                        <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                          <FiTag className="text-[#0B7285] text-[13px] shrink-0" />
                          <span>{t('productsView.catNo')}</span>
                        </div>
                        <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                        <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                          {product.specifications?.catalogueNumber || product.catalogueNumber || 'N/A'}
                        </span>
                      </div>
                      {/* row 1 */}
                      <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                        <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                          <FaFlask className="text-[#0B7285] text-[13px] shrink-0" />
                          <span>{t('productsView.casNumber')}</span>
                        </div>
                        <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                        <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                          {product.specifications?.casNumber || product.casNumber || 'N/A'}
                        </span>
                      </div>
                      {/* row 2 */}
                      <div className="flex items-center p-1.5 border-b border-[#EAF2F4] text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                        <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                          <FiTag className="text-[#0B7285] text-[13px] shrink-0" />
                          <span>{t('productsView.molFormula')}</span>
                        </div>
                        <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                        <span className="font-semibold text-heading text-left uppercase w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                          {product.specifications?.molecularFormula || product.molecularFormula || 'N/A'}
                        </span>
                      </div>
                      {/* row 3 */}
                      <div className="flex items-center p-1.5 text-[12px] bg-white group/row hover:bg-[#F8FAFC] transition-colors relative select-text cursor-text">
                        <div className="flex items-center gap-2 text-slate-700 font-bold tracking-wide w-1/2 select-text cursor-text">
                          <FaBalanceScale className="text-[#0B7285] text-[13px] shrink-0" />
                          <span>{t('productsView.molWeight')}</span>
                        </div>
                        <div className="block w-[1.5px] h-5 bg-slate-300 group-hover/row:bg-[#1AA3B6]/50 transition-colors mx-2 shrink-0"></div>
                        <span className="font-semibold text-heading text-left w-1/2 truncate pl-1 select-text cursor-text selection:bg-[#1AA3B6] selection:text-white">
                          {product.specifications?.molecularWeight || product.molecularWeight || 'N/A'}
                        </span>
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
                        {cartItems.some(item => (item.id === product._id || item._id === product._id)) ? (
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
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="text-center py-12 text-body">{t('home.newProducts.noPopular')}</div>
          )}

          {/* Navigation Arrows */}
          <button
            ref={(node) => setPrevEl(node)}
            className="absolute left-1 sm:left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-border hover:bg-background w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-lg text-body cursor-pointer sm:-ml-4"
            aria-label={t('newlySynthesizedProducts.previousSlide')}
          >
            <FaChevronLeft size={14} />
          </button>

          <button
            ref={(node) => setNextEl(node)}
            className="absolute right-1 sm:right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-border hover:bg-background w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-lg text-body cursor-pointer sm:-mr-4"
            aria-label={t('newlySynthesizedProducts.nextSlide')}
          >
            <FaChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
