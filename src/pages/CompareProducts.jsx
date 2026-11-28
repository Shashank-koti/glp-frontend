import { translateContent } from '../i18n/content';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { FiX, FiCheckCircle, FiShoppingCart, FiAlertCircle, FiArrowLeft } from 'react-icons/fi';
import { LuPanelRightDashed, LuArrowLeftRight } from 'react-icons/lu';
import { FaFlask } from 'react-icons/fa';

export default function CompareProducts() {
  const { t } = useTranslation();
  const { compareItems, removeFromCompare, clearCompare } = useCompare();
  const { addToCart, cartItems } = useCart();

  if (compareItems.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#F8FBFC] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#EAF2F4] text-center max-w-md w-full">
          <div className="w-20 h-20 bg-[#F0F7F9] rounded-full flex items-center justify-center mx-auto mb-6">
            <LuPanelRightDashed className="text-[#1AA3B6] text-4xl" />
          </div>
          <h2 className="font-extrabold text-heading mb-3 tracking-tight text-2xl">{t('compare.title') || 'Compare Products'}</h2>
          <p className="text-body mb-8 font-medium">{t('compare.emptyText') || "You haven't added any products to compare yet."}</p>
          <Link
            to="/product-categories-view/api-impurities-and-reference-standards"
            className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#1AA3B6] hover:bg-[#0B7285] text-white font-bold rounded-xl transition-colors shadow-sm"
          >
            <FiArrowLeft /> {t('compare.backToProducts') || 'Back to Products'}
          </Link>
        </div>
      </div>
    );
  }

  // Define the rows we want to display
  const rows = [
    { label: t('compare.category') || 'Category', key: 'category' },
    { label: t('compare.casNumber') || 'CAS Number', key: 'casNumber' },
    { label: t('compare.catalogueNumber') || 'Catalogue Number', key: 'catalogueNumber' },
    { label: t('compare.molecularFormula') || 'Molecular Formula', key: 'molecularFormula' },
    { label: t('compare.molecularWeight') || 'Molecular Weight', key: 'molecularWeight' },
    { label: t('compare.purity') || 'Purity', key: 'purity' },
    { label: t('compare.appearance') || 'Appearance', key: 'appearance' },
    { label: t('compare.storage') || 'Storage', key: 'storage' },
    { label: t('compare.availability') || 'Availability', key: 'availability' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FBFC] font-sans pb-20 pt-6 px-4 sm:px-6 lg:px-8 flex flex-col">
      <div className="max-w-[1600px] w-full mx-auto flex-1 flex flex-col">
        <div className="flex flex-row md:flex-row justify-between pt-4 sm:pt-4 mb-8 gap-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#1AA3B6] rounded-xl flex items-center justify-center text-white shadow-md">
              <LuArrowLeftRight size={16} />
            </div>
            <div>
              <h1 className="font-extrabold text-heading tracking-tight text-lg md:text-xl">{t('compare.title') || 'Compare Products'}</h1>
              <p className="text-body font-medium mt-0.5 text-sm">{t('compare.comparing') || 'Comparing'} {compareItems.length} {compareItems.length === 1 ? t('compareProducts.item') : t('compareProducts.items')}</p>
            </div>
          </div>
          <button
            onClick={clearCompare}
            className="font-bold text-red-500 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors border border-transparent hover:border-red-100 flex items-center gap-1.5 text-sm"
          >
            <FiX size={16} /> {t('compare.clearAll') || 'Clear All'}
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-[#EAF2F4] overflow-x-auto relative flex mx-auto w-full max-w-full">
          {/* Sticky Left Column for Labels */}
          <div className="w-36 sm:w-44 md:w-56 shrink-0 border-r border-[#EAF2F4] bg-white z-20 sticky left-0 shadow-[2px_0_10px_rgba(0,0,0,0.06)] md:shadow-[4px_0_15px_rgba(0,0,0,0.03)]">
            {/* Header placeholder */}
            <div className="h-[220px] p-3 sm:p-4 flex items-end justify-center border-b border-[#EAF2F4] bg-[#F8FBFC]">
              <span className="font-extrabold text-heading tracking-wide text-base sm:text-lg">{t('compare.features') || 'Features'}</span>
            </div>

            {/* Rows labels */}
            {rows.map((row, idx) => (
              <div key={idx} className={`h-11 px-3 sm:px-4 flex items-center font-bold text-heading text-xs sm:text-sm border-b border-[#EAF2F4] ${idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FBFC]/50'}`}>
                {row.label}
              </div>
            ))}

            {/* Footer placeholder */}
            <div className="h-20 p-4 border-b-0"></div>
          </div>

          {/* Horizontally Scrollable Content Area */}
          <div className="flex-1 overflow-visible bg-white flex w-max">
            {compareItems.map((product) => (
              <div key={product._id} className="w-46 sm:w-54 shrink-0 border-r border-[#EAF2F4] flex flex-col hover:bg-slate-50/50 transition-colors">

                {/* Product Header Card */}
                <div className="h-[220px] p-4 sm:p- flex flex-col items-center justify-between border-b border-[#EAF2F4] relative group">
                  <button
                    onClick={() => removeFromCompare(product._id)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100 z-10"
                    title={t('compareProducts.removeFromCompare')}
                  >
                    <FiX size={16} />
                  </button>

                  <div className="w-32 h-32 relative flex items-center justify-center">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    ) : (
                      <FaFlask size={28} className="text-slate-300" />
                    )}
                  </div>

                  <Link to={`/products/${product.slug}`} className="text-center w-full">
                    <h3 className="font-extrabold text-heading text-[15px] leading-snug line-clamp-2 hover:text-[#1AA3B6] transition-colors">
                      {product.name.split(";")[0]}
                    </h3>
                  </Link>
                </div>

                {/* Property Rows */}
                {rows.map((row, idx) => {
                  let val = product.specifications?.[row.key] || product[row.key];
                  if (row.key === 'category' && typeof val === 'object' && val !== null) {
                    val = val.categoryName;
                  }

                  return (
                    <div key={idx} className={`h-11 px-4 flex items-center justify-center text-center text-[13px] font-semibold text-body border-b border-[#EAF2F4] ${idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FBFC]/50'}`}>
                      {(['category', 'availability', 'appearance', 'storage'].includes(row.key) ? translateContent(t, val) : val) || '-'}
                    </div>
                  );
                })}

                {/* Footer Action */}
                <div className="h-20 p-4 flex items-center justify-center bg-white border-t border-[#EAF2F4]">
                  <button
                    onClick={() => addToCart(product)}
                    className={`w-full flex items-center justify-center gap-1.5 font-bold py-2.5 rounded-xl transition-all shadow-sm text-[13px] ${cartItems.some(item => item.id === product._id)
                      ? 'bg-[#E8F4F6] text-[#0B7285] border border-[#1AA3B6]/20'
                      : 'bg-[#0B7285] hover:bg-[#1AA3B6] text-white border-0'
                      }`}
                  >
                    {cartItems.some(item => item.id === product._id) ? (
                      <>
                        <FiCheckCircle size={16} /> {t('compare.added') || 'Added'}
                      </>
                    ) : (
                      <>
                        <FiShoppingCart size={16} /> {t('compare.addToRfq') || 'Add to RFQ'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
