import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { productsAPI, reviewsAPI } from '../utils/api';
import { useCartStore, useWishlistStore, useAuthStore } from '../context/store';
import toast from 'react-hot-toast';

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('desc');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [related, setRelated] = useState([]);

  const addItem = useCartStore(s => s.addItem);
  const { toggle, has } = useWishlistStore();
  const { isLoggedIn } = useAuthStore();

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    productsAPI.getBySlug(slug)
      .then(r => {
        setProduct(r.data);
        // Fetch related
        return productsAPI.getAll({ categorySlug: r.data.categorySlug, pageSize: 4 });
      })
      .then(r => setRelated(r.data.items.filter(p => p.slug !== slug)))
      .catch(() => toast.error('لم يتم العثور على المنتج'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, qty);
    toast.success(`✅ تمت الإضافة: ${product.nameAr}`, { icon: '🛋️' });
    window.dispatchEvent(new Event('open-cart'));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn()) { toast.error('يجب تسجيل الدخول أولاً'); navigate('/login'); return; }
    setSubmitting(true);
    try {
      await reviewsAPI.add(product.id, reviewForm);
      toast.success('✅ تم إرسال تقييمك وسيظهر بعد المراجعة');
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.message || 'خطأ في إرسال التقييم');
    } finally {
      setSubmitting(false);
    }
  };

  const discount = product?.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!product) return (
    <div style={{ textAlign: 'center', padding: '100px 20px' }}>
      <p style={{ fontSize: 56, marginBottom: 16 }}>😕</p>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 16 }}>المنتج غير موجود</h2>
      <Link to="/shop" className="btn btn-primary">تصفح المتجر</Link>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{product.nameAr} | زاد هوم</title>
        <meta name="description" content={product.descriptionAr || `${product.nameAr} - ${product.nameEn} بسعر ${product.price?.toLocaleString()} جنيه`} />
        <meta name="keywords" content={`${product.nameAr}, ${product.nameEn}, أثاث, زاد هوم, ${product.categoryNameAr}`} />
        <meta property="og:title" content={`${product.nameAr} | زاد هوم`} />
        <meta property="og:description" content={product.descriptionAr} />
        {product.images?.[0] && <meta property="og:image" content={product.images[0]} />}
      </Helmet>

      {/* BREADCRUMB */}
      <div style={{ background: 'var(--beige-100)', padding: '14px 0', borderBottom: '1px solid var(--beige-200)' }}>
        <div className="container" style={{ fontSize: 13, color: 'var(--brown-400)' }}>
          <Link to="/" style={{ color: 'var(--gold)' }}>الرئيسية</Link> /&nbsp;
          <Link to="/shop" style={{ color: 'var(--gold)' }}>المتجر</Link> /&nbsp;
          <Link to={`/shop/${product.categorySlug}`} style={{ color: 'var(--gold)' }}>{product.categoryNameAr}</Link> /&nbsp;
          <span style={{ color: 'var(--brown-700)' }}>{product.nameAr}</span>
        </div>
      </div>

      {/* MAIN */}
      <div className="container" style={{ padding: '60px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>

          {/* IMAGE GALLERY */}
          <div>
            <motion.div
              key={activeImg}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              style={{ borderRadius: 16, overflow: 'hidden', background: 'var(--beige-100)', height: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, position: 'relative', border: '1px solid var(--beige-200)' }}
            >
              {product.images?.length > 0 && product.images[activeImg] ? (
                <img src={product.images[activeImg]} alt={product.nameAr} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ fontSize: 120, opacity: 0.4 }}>🛋️</div>
              )}
              {discount && (
                <div style={{ position: 'absolute', top: 16, right: 16, background: '#C0392B', color: '#fff', borderRadius: 8, padding: '6px 14px', fontWeight: 700, fontSize: 14 }}>
                  خصم {discount}%
                </div>
              )}
              {/* Wishlist */}
              <button
                onClick={() => { toggle(product); toast.success(has(product.id) ? 'تمت الإزالة من المفضلة' : '❤️ تمت الإضافة للمفضلة'); }}
                style={{ position: 'absolute', top: 16, left: 16, background: '#fff', border: 'none', borderRadius: '50%', width: 44, height: 44, fontSize: 20, cursor: 'pointer', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'var(--transition)' }}
              >
                {has(product.id) ? '❤️' : '🤍'}
              </button>
            </motion.div>

            {/* Thumbnails */}
            {product.images?.length > 1 && (
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} style={{
                    width: 80, height: 80, borderRadius: 10, overflow: 'hidden', border: i === activeImg ? '2.5px solid var(--gold)' : '1.5px solid var(--beige-200)', cursor: 'pointer', flexShrink: 0, background: 'var(--beige-100)', transition: 'var(--transition)'
                  }}>
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* PRODUCT INFO */}
          <div>
            <span style={{ fontFamily: 'var(--font-classic)', fontSize: 13, letterSpacing: 3, color: 'var(--gold)', textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>{product.categoryNameAr}</span>

            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, color: 'var(--brown-800)', lineHeight: 1.2, marginBottom: 8 }}>{product.nameAr}</h1>
            <p style={{ fontFamily: 'var(--font-classic)', fontSize: 16, color: 'var(--brown-400)', letterSpacing: 1, marginBottom: 16 }}>{product.nameEn}</p>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <span style={{ color: 'var(--gold)', fontSize: 18 }}>{'⭐'.repeat(Math.round(product.rating || 5))}</span>
              <span style={{ fontSize: 14, color: 'var(--brown-400)' }}>({product.reviewsCount} تقييم)</span>
              {product.badge && <span className={`badge badge-${product.badge}`}>{product.badge === 'new' ? 'جديد' : product.badge === 'sale' ? 'تخفيض' : '🔥 رائج'}</span>}
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 28, padding: '20px 0', borderTop: '1px solid var(--beige-200)', borderBottom: '1px solid var(--beige-200)' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 700, color: 'var(--brown-800)' }}>{product.price?.toLocaleString()}</span>
              <span style={{ fontSize: 18, color: 'var(--brown-500)' }}>ج.م</span>
              {product.oldPrice && (
                <span style={{ fontSize: 20, color: 'var(--brown-400)', textDecoration: 'line-through' }}>{product.oldPrice?.toLocaleString()} ج.م</span>
              )}
            </div>

            {/* SKU & stock */}
            <div style={{ display: 'flex', gap: 24, marginBottom: 20, fontSize: 13, color: 'var(--brown-400)' }}>
              {product.sku && <span>كود: <strong style={{ color: 'var(--brown-700)' }}>{product.sku}</strong></span>}
              <span>المخزون: <strong style={{ color: product.stock > 5 ? 'var(--success)' : '#C0392B' }}>{product.stock > 0 ? `${product.stock} قطعة` : 'غير متوفر'}</strong></span>
            </div>

            {/* Specs quick */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28 }}>
              {[['الخامة', product.material], ['الأبعاد', product.dimensions], ['اللون', product.color], ['الوزن', product.weight ? `${product.weight} كجم` : null]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} style={{ background: 'var(--beige-50)', borderRadius: 8, padding: '10px 14px', border: '1px solid var(--beige-200)' }}>
                  <div style={{ fontSize: 11, color: 'var(--brown-400)', marginBottom: 3 }}>{k}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--brown-800)' }}>{v}</div>
                </div>
              ))}
            </div>

            {/* Quantity + CTA */}
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--beige-300)', borderRadius: 8, overflow: 'hidden' }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: 42, height: 50, background: 'var(--beige-100)', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--brown-700)' }}>−</button>
                <span style={{ width: 48, textAlign: 'center', fontSize: 17, fontWeight: 700, color: 'var(--brown-800)' }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={{ width: 42, height: 50, background: 'var(--beige-100)', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--brown-700)' }}>+</button>
              </div>
              <button className="btn btn-primary" style={{ flex: 1, padding: '14px 0', fontSize: 16 }} onClick={handleAddToCart} disabled={product.stock === 0}>
                {product.stock === 0 ? 'غير متوفر' : '🛒 أضف للسلة'}
              </button>
            </div>

            <button className="btn btn-gold btn-full" onClick={() => { handleAddToCart(); navigate('/checkout'); }}>
              ⚡ اشتري الآن
            </button>

            {/* Trust badges */}
            <div style={{ display: 'flex', gap: 20, marginTop: 24, fontSize: 12, color: 'var(--brown-400)' }}>
              <span>🚚 شحن مجاني +5000</span>
              <span>🏆 ضمان سنة</span>
              <span>🔄 إرجاع 30 يوم</span>
              <span>💳 دفع آمن</span>
            </div>
          </div>
        </div>

        {/* TABS: Description / Specs / Reviews */}
        <div style={{ marginTop: 72 }}>
          <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid var(--beige-200)', marginBottom: 40 }}>
            {[['desc', 'الوصف'], ['specs', 'المواصفات'], ['reviews', `التقييمات (${product.reviews?.length || 0})`]].map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} style={{
                padding: '14px 32px', border: 'none', background: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-ar)', fontSize: 15, fontWeight: tab === id ? 700 : 400,
                color: tab === id ? 'var(--brown-800)' : 'var(--brown-400)',
                borderBottom: tab === id ? '3px solid var(--gold)' : '3px solid transparent',
                marginBottom: -2, transition: 'var(--transition)'
              }}>{label}</button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              {tab === 'desc' && (
                <div style={{ maxWidth: 720, lineHeight: 1.9, fontSize: 16, color: 'var(--brown-600)' }}>
                  <p>{product.descriptionAr || 'لا يوجد وصف متاح حالياً.'}</p>
                  {product.descriptionEn && <p style={{ marginTop: 20, fontFamily: 'var(--font-classic)', fontSize: 15, color: 'var(--brown-400)', direction: 'ltr', textAlign: 'left' }}>{product.descriptionEn}</p>}
                </div>
              )}

              {tab === 'specs' && (
                <div style={{ maxWidth: 600 }}>
                  {[['الخامة', product.material], ['الأبعاد', product.dimensions], ['اللون', product.color], ['الوزن', product.weight ? `${product.weight} كجم` : null], ['كود المنتج', product.sku], ['القسم', product.categoryNameAr]].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--beige-200)', fontSize: 15 }}>
                      <span style={{ color: 'var(--brown-400)', fontWeight: 500 }}>{k}</span>
                      <span style={{ color: 'var(--brown-800)', fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'reviews' && (
                <div style={{ maxWidth: 720 }}>
                  {/* Reviews list */}
                  {product.reviews?.length > 0 ? (
                    <div style={{ marginBottom: 48 }}>
                      {product.reviews.map(r => (
                        <div key={r.id} style={{ padding: '24px 0', borderBottom: '1px solid var(--beige-200)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--beige-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: 'var(--brown-700)' }}>
                                {r.userName?.[0]}
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--brown-800)' }}>{r.userName}</div>
                                <div style={{ fontSize: 12, color: 'var(--brown-400)' }}>{new Date(r.createdAt).toLocaleDateString('ar-EG')}</div>
                              </div>
                            </div>
                            <span style={{ color: 'var(--gold)', fontSize: 16 }}>{'⭐'.repeat(r.rating)}</span>
                          </div>
                          {r.comment && <p style={{ fontSize: 15, color: 'var(--brown-600)', lineHeight: 1.7 }}>{r.comment}</p>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--brown-400)', marginBottom: 40 }}>لا توجد تقييمات بعد. كن أول من يقيّم هذا المنتج!</p>
                  )}

                  {/* Add Review Form */}
                  <div style={{ background: 'var(--beige-50)', borderRadius: 16, padding: 32, border: '1px solid var(--beige-200)' }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--brown-800)', marginBottom: 24 }}>أضف تقييمك</h3>
                    {!isLoggedIn() ? (
                      <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <p style={{ color: 'var(--brown-500)', marginBottom: 16 }}>يجب تسجيل الدخول لإضافة تقييم</p>
                        <Link to="/login" className="btn btn-primary">تسجيل الدخول</Link>
                      </div>
                    ) : (
                      <form onSubmit={handleReviewSubmit}>
                        <div className="form-group">
                          <label className="form-label">تقييمك</label>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {[1, 2, 3, 4, 5].map(n => (
                              <button key={n} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: n }))}
                                style={{ fontSize: 28, background: 'none', border: 'none', cursor: 'pointer', opacity: n <= reviewForm.rating ? 1 : 0.3, transition: 'opacity 0.2s' }}>⭐</button>
                            ))}
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">تعليقك (اختياري)</label>
                          <textarea className="form-textarea" value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} placeholder="شاركنا رأيك في هذا المنتج..." />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                          {submitting ? '⏳ جاري الإرسال...' : 'إرسال التقييم'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* RELATED PRODUCTS */}
        {related.length > 0 && (
          <div style={{ marginTop: 80 }}>
            <div className="section-header">
              <span className="section-eyebrow">RELATED PRODUCTS</span>
              <h2 className="section-title" style={{ fontSize: 32 }}>منتجات ذات صلة</h2>
            </div>
            <div className="products-grid">
              {related.map(p => (
                <motion.div key={p.id} className="product-card" whileHover={{ y: -10 }} onClick={() => navigate(`/product/${p.slug}`)}>
                  <div className="product-img-wrap">
                    {p.primaryImage ? <img src={p.primaryImage} alt={p.nameAr} loading="lazy" /> : <div className="product-img-placeholder" style={{ background: 'linear-gradient(135deg,var(--beige-200),var(--brown-400))' }}>🛋️</div>}
                    {p.badge && <div className="product-badge-wrap"><span className={`badge badge-${p.badge}`}>{p.badge === 'new' ? 'جديد' : p.badge === 'sale' ? 'تخفيض' : '🔥'}</span></div>}
                  </div>
                  <div className="product-body">
                    <div className="product-name-ar">{p.nameAr}</div>
                    <div className="product-footer">
                      <div className="product-price">
                        <span className="price-now">{p.price?.toLocaleString()} ج.م</span>
                        {p.oldPrice && <span className="price-old">{p.oldPrice?.toLocaleString()} ج.م</span>}
                      </div>
                      <button className="add-cart-btn" onClick={e => { e.stopPropagation(); addItem(p); toast.success(`✅ ${p.nameAr}`); window.dispatchEvent(new Event('open-cart')); }}>+ أضف</button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
