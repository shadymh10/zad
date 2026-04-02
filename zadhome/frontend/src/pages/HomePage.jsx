import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { productsAPI } from '../utils/api';
import { useCartStore, useWishlistStore } from '../context/store';
import toast from 'react-hot-toast';

const CATS = [
  { slug: 'living-room', icon: '🛋️', ar: 'غرفة المعيشة', en: 'Living Room', desc: '+180 منتج', color: '#A0856A' },
  { slug: 'bedroom', icon: '🛏️', ar: 'غرفة النوم', en: 'Bedroom', desc: '+210 منتج', color: '#8B6E54' },
  { slug: 'kids-room', icon: '🧸', ar: 'غرفة أطفال', en: 'Kids Room', desc: '+90 منتج', color: '#C9A96E' },
  { slug: 'kitchen-dining', icon: '🍽️', ar: 'المطبخ والسفرة', en: 'Kitchen & Dining', desc: '+140 منتج', color: '#6B5240' },
  { slug: 'sofas-corners', icon: '🪑', ar: 'الكنب والركن', en: 'Sofas & Corners', desc: '+120 منتج', color: '#4A3728' },
  { slug: 'office-study', icon: '📚', ar: 'المكتب والدراسة', en: 'Office & Study', desc: '+95 منتج', color: '#A0856A' },
  { slug: 'bathroom', icon: '🚿', ar: 'الحمام', en: 'Bathroom', desc: '+60 منتج', color: '#8B6E54' },
  { slug: 'decor', icon: '🪴', ar: 'ديكور وإكسسوارات', en: 'Decor', desc: '+200 منتج', color: '#C9A96E' },
];

const TESTIMONIALS = [
  { name: 'أحمد محمود', city: 'القاهرة', text: 'الأثاث رائع وجودة تفوق التوقعات! الركنة التي اشتريتها من زاد هوم راقية جداً والخشب أصلي 100%.', rating: 5, avatar: 'أ.م' },
  { name: 'سارة إبراهيم', city: 'الإسكندرية', text: 'كنت خايفة أشتري أونلاين بس الصور طابقت المنتج بالظبط. خدمة التوصيل سريعة وفريق التركيب محترف.', rating: 5, avatar: 'س.إ' },
  { name: 'محمد علي', city: 'دمياط', text: 'أفضل متجر أثاث أونلاين في مصر. أسعار معقولة جداً بالنسبة للجودة والخامات. سأشتري منهم دائماً.', rating: 5, avatar: 'م.ع' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] } })
};

function ProductCard({ product }) {
  const addItem = useCartStore(s => s.addItem);
  const { toggle, has } = useWishlistStore();
  const navigate = useNavigate();
  const wished = has(product.id);

  const handleAdd = (e) => {
    e.stopPropagation();
    addItem(product);
    toast.success(`✅ تمت الإضافة: ${product.nameAr}`, { icon: '🛋️' });
    window.dispatchEvent(new Event('open-cart'));
  };

  return (
    <motion.div
      className="product-card"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      onClick={() => navigate(`/product/${product.slug}`)}
    >
      <div className="product-img-wrap">
        {product.primaryImage ? (
          <img src={product.primaryImage} alt={product.nameAr} loading="lazy" />
        ) : (
          <div className="product-img-placeholder" style={{ background: 'linear-gradient(135deg, var(--beige-200), var(--brown-400))' }}>🛋️</div>
        )}
        <div className="product-actions-overlay">
          <button className="icon-btn" onClick={e => { e.stopPropagation(); toggle(product); toast.success(wished ? 'تمت الإزالة من المفضلة' : '❤️ تمت الإضافة للمفضلة'); }} title="المفضلة">
            {wished ? '❤️' : '🤍'}
          </button>
          <button className="icon-btn" onClick={e => { e.stopPropagation(); navigate(`/product/${product.slug}`); }} title="عرض سريع">👁️</button>
        </div>
        {product.badge && <div className="product-badge-wrap"><span className={`badge badge-${product.badge}`}>{product.badge === 'new' ? 'جديد' : product.badge === 'sale' ? 'تخفيض' : '🔥 رائج'}</span></div>}
      </div>

      <div className="product-body">
        <div className="product-rating">
          <span className="stars">{'⭐'.repeat(Math.round(product.rating || 5))}</span>
          <span className="rating-cnt">({product.reviewsCount})</span>
        </div>
        <div className="product-name-ar">{product.nameAr}</div>
        <div className="product-name-en">{product.nameEn}</div>
        <div className="product-footer">
          <div className="product-price">
            <span className="price-now">{product.price?.toLocaleString()} ج.م</span>
            {product.oldPrice && <span className="price-old">{product.oldPrice?.toLocaleString()} ج.م</span>}
          </div>
          <button className="add-cart-btn" onClick={handleAdd}>+ أضف للسلة</button>
        </div>
      </div>
    </motion.div>
  );
}

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);

  useEffect(() => {
    productsAPI.getAll({ isFeatured: true, pageSize: 8 })
      .then(r => setFeatured(r.data.items || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Helmet>
        <title>زاد هوم | أثاث مودرن وكلاسيكي فاخر في مصر</title>
        <meta name="description" content="زاد هوم - متجرك الأول للأثاث المنزلي الفاخر. غرف معيشة، نوم، أطفال، مطبخ، كنب وركن بأعلى جودة وأفضل الأسعار. شحن مجاني للطلبات فوق 5000 جنيه." />
        <meta name="keywords" content="أثاث, زاد هوم, غرفة نوم, كنبة, ركنة, أثاث مصر, furniture egypt, أثاث مودرن, أثاث كلاسيكي, دمياط" />
        <meta property="og:title" content="زاد هوم | أثاث فاخر في مصر" />
        <meta property="og:description" content="أجود الأثاث المنزلي بأرقى التصاميم" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://zadhome.eg" />
      </Helmet>

      {/* HERO */}
      <section ref={heroRef} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 'calc(100vh - 110px)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '80px 60px 80px 40px', background: '#fff', position: 'relative', overflow: 'hidden' }}>
          {/* background texture */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(45deg,transparent,transparent 40px,rgba(201,169,110,0.03) 40px,rgba(201,169,110,0.03) 80px)', pointerEvents: 'none' }} />

          <motion.span variants={fadeUp} initial="hidden" animate="visible" custom={0}
            style={{ fontFamily: 'var(--font-classic)', fontSize: 13, letterSpacing: 5, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 20, display: 'block' }}>
            LUXURY FURNITURE COLLECTION 2025
          </motion.span>

          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1}
            style={{ fontFamily: 'var(--font-display)', fontSize: 64, fontWeight: 700, color: 'var(--brown-800)', lineHeight: 1.1, marginBottom: 24 }}>
            أثاث يعكس<br /><span style={{ color: 'var(--gold)', fontStyle: 'italic' }}>تميّزك</span>
          </motion.h1>

          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2}
            style={{ fontSize: 18, color: 'var(--brown-500)', lineHeight: 1.8, maxWidth: 440, marginBottom: 40 }}>
            اكتشف تشكيلتنا الحصرية من الأثاث المودرن والكلاسيكي المصنوع بأجود الخامات الطبيعية لكل غرفة في منزلك
          </motion.p>

          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} style={{ display: 'flex', gap: 16 }}>
            <Link to="/shop" className="btn btn-primary btn-lg">تسوق الآن</Link>
            <Link to="/about" className="btn btn-secondary btn-lg">اعرف أكتر</Link>
          </motion.div>

          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}
            style={{ display: 'flex', gap: 48, marginTop: 48, paddingTop: 32, borderTop: '1px solid var(--beige-200)' }}>
            {[['2,400+', 'منتج متاح'], ['15K+', 'عميل سعيد'], ['5★', 'متوسط التقييم'], ['1 سنة', 'ضمان']].map(([num, label]) => (
              <div key={label} style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--brown-800)' }}>{num}</div>
                <div style={{ fontSize: 13, color: 'var(--brown-400)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Hero Visual */}
        <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1, ease: 'easeOut' }}
          style={{ background: 'linear-gradient(135deg, var(--beige-200) 0%, var(--beige-300) 50%, var(--brown-400) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <svg viewBox="0 0 600 500" xmlns="http://www.w3.org/2000/svg" style={{ width: '85%', maxWidth: 500 }}>
            {/* Floor */}
            <rect x="0" y="400" width="600" height="100" fill="#C4A882" rx="0"/>
            <ellipse cx="300" cy="410" rx="240" ry="22" fill="#A0856A" opacity="0.5"/>
            {/* Sofa */}
            <rect x="80" y="295" width="440" height="110" rx="18" fill="#8B6E54"/>
            <rect x="90" y="235" width="420" height="80" rx="16" fill="#6B5240"/>
            <rect x="100" y="300" width="120" height="95" rx="12" fill="#A0856A"/>
            <rect x="240" y="300" width="120" height="95" rx="12" fill="#A0856A"/>
            <rect x="380" y="300" width="120" height="95" rx="12" fill="#A0856A"/>
            <rect x="68" y="265" width="34" height="140" rx="12" fill="#6B5240"/>
            <rect x="498" y="265" width="34" height="140" rx="12" fill="#6B5240"/>
            <rect x="100" y="400" width="22" height="24" rx="5" fill="#4A3728"/>
            <rect x="238" y="400" width="22" height="24" rx="5" fill="#4A3728"/>
            <rect x="340" y="400" width="22" height="24" rx="5" fill="#4A3728"/>
            <rect x="478" y="400" width="22" height="24" rx="5" fill="#4A3728"/>
            {/* Coffee Table */}
            <rect x="185" y="388" width="230" height="18" rx="7" fill="#C9A96E"/>
            <rect x="205" y="406" width="12" height="22" rx="4" fill="#A0856A"/>
            <rect x="383" y="406" width="12" height="22" rx="4" fill="#A0856A"/>
            {/* Table decor */}
            <circle cx="260" cy="385" r="11" fill="#E8D4A8" opacity="0.9"/>
            <circle cx="300" cy="382" r="8" fill="#8B6E54" opacity="0.8"/>
            <circle cx="335" cy="384" r="10" fill="#C9A96E"/>
            {/* Plant */}
            <rect x="498" y="310" width="20" height="88" rx="5" fill="#C4A882"/>
            <ellipse cx="508" cy="307" rx="34" ry="42" fill="#7A9E6E" opacity="0.9"/>
            <ellipse cx="490" cy="292" rx="22" ry="30" fill="#5C8254" opacity="0.8"/>
            <ellipse cx="526" cy="288" rx="20" ry="26" fill="#6B9464"/>
            {/* Artwork on wall */}
            <rect x="110" y="70" width="140" height="100" rx="5" fill="none" stroke="#C9A96E" strokeWidth="2.5"/>
            <rect x="124" y="82" width="112" height="76" fill="#E8D4A8" opacity="0.3"/>
            <rect x="340" y="60" width="100" height="70" rx="5" fill="none" stroke="#A0856A" strokeWidth="2"/>
            {/* Light */}
            <ellipse cx="300" cy="12" rx="130" ry="10" fill="#E8D4A8" opacity="0.35"/>
          </svg>
          {/* Floating badges */}
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'absolute', top: '15%', right: '8%', background: '#fff', borderRadius: 12, padding: '12px 18px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 13, fontWeight: 700, color: 'var(--brown-800)' }}>
            🏆 جودة مضمونة
          </motion.div>
          <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            style={{ position: 'absolute', bottom: '20%', left: '6%', background: 'var(--brown-800)', borderRadius: 12, padding: '12px 18px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', fontSize: 13, fontWeight: 700, color: 'var(--gold-light)' }}>
            🚚 شحن مجاني
          </motion.div>
        </motion.div>
      </section>

      {/* CATEGORIES */}
      <section style={{ padding: '100px 0', background: 'var(--beige-50)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">SHOP BY CATEGORY</span>
            <h2 className="section-title">تسوق حسب القسم</h2>
            <p className="section-desc">اختر من مجموعاتنا المتنوعة التي تناسب كل غرفة وكل ذوق</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {CATS.map((cat, i) => (
              <motion.div key={cat.slug} variants={fadeUp} initial="hidden" whileInView="visible" custom={i * 0.08} viewport={{ once: true }}>
                <Link to={`/shop/${cat.slug}`} style={{
                  display: 'block', borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
                  height: 300, position: 'relative', textDecoration: 'none'
                }}>
                  <motion.div whileHover={{ scale: 1.04 }} transition={{ duration: 0.4 }}
                    style={{ width: '100%', height: '100%', background: `linear-gradient(160deg, ${cat.color}55 0%, ${cat.color} 100%)`, display: 'flex', alignItems: 'flex-end', padding: 28 }}>
                    <div style={{ color: '#fff' }}>
                      <div style={{ fontSize: 44, marginBottom: 10 }}>{cat.icon}</div>
                      <div style={{ fontFamily: 'var(--font-ar)', fontSize: 19, fontWeight: 700 }}>{cat.ar}</div>
                      <div style={{ fontFamily: 'var(--font-classic)', fontSize: 12, letterSpacing: 2, opacity: 0.8, marginTop: 4 }}>{cat.en}</div>
                      <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8, background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: 10, display: 'inline-block' }}>{cat.desc}</div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section style={{ padding: '100px 0', background: '#fff' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">FEATURED COLLECTION</span>
            <h2 className="section-title">أبرز المنتجات</h2>
            <p className="section-desc">تشكيلة مختارة بعناية من أجود قطع الأثاث المودرن والكلاسيكي</p>
          </div>

          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 48 }}>
            <Link to="/shop" className="btn btn-secondary btn-lg">عرض جميع المنتجات</Link>
          </div>
        </div>
      </section>

      {/* WHY ZAD HOME */}
      <section style={{ padding: '80px 0', background: 'var(--brown-800)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40 }}>
            {[
              { icon: '🚚', title: 'شحن مجاني', desc: 'للطلبات فوق 5,000 جنيه لجميع محافظات مصر' },
              { icon: '🏆', title: 'ضمان سنة كاملة', desc: 'على جميع المنتجات مع خدمة صيانة متخصصة' },
              { icon: '🔄', title: 'إرجاع مجاني', desc: 'أعد المنتج خلال 30 يوم دون أي رسوم' },
              { icon: '💳', title: 'دفع آمن 100%', desc: 'بطاقة بنكية، InstaPay، أو كاش عند الاستلام' },
            ].map((f, i) => (
              <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" custom={i * 0.1} viewport={{ once: true }}
                style={{ textAlign: 'center' }}>
                <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', fontSize: 28 }}>{f.icon}</div>
                <div style={{ fontFamily: 'var(--font-ar)', fontSize: 17, fontWeight: 700, color: 'var(--gold-light)', marginBottom: 10 }}>{f.title}</div>
                <p style={{ fontSize: 14, color: 'var(--beige-300)', lineHeight: 1.7 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: '100px 0', background: 'var(--beige-100)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">CUSTOMER REVIEWS</span>
            <h2 className="section-title">ماذا يقول عملاؤنا</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" custom={i * 0.1} viewport={{ once: true }}
                style={{ background: '#fff', borderRadius: 16, padding: 36, border: '1px solid var(--beige-200)', transition: 'var(--transition)' }}
                whileHover={{ y: -6, boxShadow: 'var(--shadow-md)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 64, color: 'var(--gold-light)', lineHeight: 0.5, marginBottom: 20 }}>"</div>
                <p style={{ fontSize: 15, color: 'var(--brown-500)', lineHeight: 1.8, marginBottom: 24, fontStyle: 'italic' }}>{t.text}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--beige-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: 'var(--brown-700)' }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--brown-800)' }}>{t.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--brown-400)' }}>{t.city} {'⭐'.repeat(t.rating)}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section style={{ padding: '80px 0', background: 'var(--beige-200)', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 600 }}>
          <span className="section-eyebrow">NEWSLETTER</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 38, color: 'var(--brown-800)', marginBottom: 14 }}>اشترك في نشرتنا البريدية</h2>
          <p style={{ color: 'var(--brown-500)', marginBottom: 32 }}>احصل على أحدث العروض والمنتجات الجديدة أول بأول</p>
          <form style={{ display: 'flex', gap: 12 }} onSubmit={e => { e.preventDefault(); toast.success('🎉 تم الاشتراك بنجاح!'); e.target.reset(); }}>
            <input className="form-input" type="email" placeholder="بريدك الإلكتروني..." required style={{ flex: 1 }} />
            <button type="submit" className="btn btn-primary">اشترك</button>
          </form>
        </div>
      </section>
    </>
  );
}
