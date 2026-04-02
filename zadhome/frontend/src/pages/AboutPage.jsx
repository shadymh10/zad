import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { contactAPI } from '../utils/api';
import { useCartStore, useWishlistStore, useAuthStore } from '../context/store';
import toast from 'react-hot-toast';

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1 } })
};

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
export function AboutPage() {
  return (
    <>
      <Helmet>
        <title>عن زاد هوم | أثاث فاخر في مصر</title>
        <meta name="description" content="زاد هوم — متجر الأثاث المنزلي الفاخر في مصر. قصتنا، قيمنا، وفريقنا المتخصص في تقديم أجود الأثاث بأفضل الأسعار." />
        <meta name="keywords" content="عن زاد هوم, متجر أثاث مصر, زاد هوم, furniture store egypt, أثاث دمياط" />
      </Helmet>

      {/* HERO */}
      <div style={{ background: 'var(--brown-800)', padding: '80px 0', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(45deg,transparent,transparent 40px,rgba(201,169,110,0.05) 40px,rgba(201,169,110,0.05) 80px)' }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontFamily: 'var(--font-classic)', fontSize: 13, letterSpacing: 5, color: 'var(--gold)', textTransform: 'uppercase', display: 'block', marginBottom: 16 }}>OUR STORY</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ fontFamily: 'var(--font-display)', fontSize: 56, color: 'var(--gold-light)', marginBottom: 20, lineHeight: 1.1 }}>
            عن <span style={{ fontStyle: 'italic' }}>زاد هوم</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ fontSize: 18, color: 'var(--beige-300)', maxWidth: 600, margin: '0 auto', lineHeight: 1.8 }}>
            نحن لسنا مجرد متجر أثاث — نحن نساعدك في تحويل منزلك إلى مكان تحبه
          </motion.p>
        </div>
      </div>

      {/* STORY */}
      <section style={{ padding: '100px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <span className="section-eyebrow">قصتنا</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--brown-800)', marginBottom: 24, lineHeight: 1.2 }}>من دمياط إلى كل بيت مصري</h2>
              <p style={{ fontSize: 16, color: 'var(--brown-500)', lineHeight: 1.9, marginBottom: 20 }}>
                بدأت زاد هوم عام 2019 بحلم بسيط: أن يحصل كل مصري على أثاث عالي الجودة بسعر عادل. انطلقنا من دمياط، عاصمة الأثاث المصري، محمّلين بخبرة حرفية تمتد لعقود.
              </p>
              <p style={{ fontSize: 16, color: 'var(--brown-500)', lineHeight: 1.9, marginBottom: 32 }}>
                اليوم، نفخر بخدمة أكثر من 15,000 عميل سعيد في جميع أنحاء مصر، مع مجموعة تضم أكثر من 2,400 قطعة أثاث مودرن وكلاسيكي ومعاصر.
              </p>
              <div style={{ display: 'flex', gap: 40 }}>
                {[['2019', 'تأسيس المتجر'], ['15K+', 'عميل سعيد'], ['2400+', 'منتج'], ['5★', 'تقييم متوسط']].map(([n, l]) => (
                  <div key={l} style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--brown-800)' }}>{n}</div>
                    <div style={{ fontSize: 12, color: 'var(--brown-400)', marginTop: 4 }}>{l}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" custom={1} viewport={{ once: true }}
              style={{ height: 500, borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(135deg, var(--beige-200), var(--brown-400))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 400 400" style={{ width: '80%' }}>
                <text x="200" y="160" textAnchor="middle" fontFamily="Tajawal" fontSize="80" fill="#6B5240" opacity="0.3">🏠</text>
                <text x="200" y="280" textAnchor="middle" fontFamily="Tajawal" fontSize="32" fontWeight="700" fill="#4A3728">زاد هوم</text>
                <text x="200" y="320" textAnchor="middle" fontFamily="Cormorant Garamond" fontSize="16" letterSpacing="4" fill="#A0856A">ZAD HOME</text>
              </svg>
            </motion.div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section style={{ padding: '80px 0', background: 'var(--beige-100)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">OUR VALUES</span>
            <h2 className="section-title">قيمنا ومبادئنا</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
            {[
              { icon: '🏆', title: 'الجودة أولاً', desc: 'نختار كل منتج بعناية فائقة ونتحقق من جودة الخامات والتشطيب قبل إضافته لمتجرنا.' },
              { icon: '💚', title: 'الأمانة والشفافية', desc: 'ما تراه هو ما ستحصل عليه. نضمن أن تكون صور المنتجات وأوصافها دقيقة ومطابقة للحقيقة.' },
              { icon: '🤝', title: 'خدمة من القلب', desc: 'عملاؤنا عائلتنا. نحرص على إسعادهم من لحظة الشراء حتى ما بعد التركيب.' },
              { icon: '🌟', title: 'الابتكار المستمر', desc: 'نتابع أحدث صيحات الأثاث العالمية ونقدمها بلمسة شرقية أصيلة تناسب البيت المصري.' },
              { icon: '🚀', title: 'التوصيل السريع', desc: 'نلتزم بمواعيد التوصيل ونوفر خدمة التركيب المتخصصة في جميع محافظات مصر.' },
              { icon: '♻️', title: 'المسؤولية البيئية', desc: 'نستخدم خامات مستدامة ونعمل مع موردين يلتزمون بمعايير البيئة والاستدامة.' },
            ].map((v, i) => (
              <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" custom={i * 0.08} viewport={{ once: true }}
                style={{ background: '#fff', borderRadius: 16, padding: 32, border: '1px solid var(--beige-200)' }}
                whileHover={{ y: -4, boxShadow: 'var(--shadow-md)' }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>{v.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--brown-800)', marginBottom: 12 }}>{v.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--brown-500)', lineHeight: 1.8 }}>{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 0', background: 'var(--brown-800)', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 42, color: 'var(--gold-light)', marginBottom: 20 }}>جاهز تبدأ تتسوق؟</h2>
          <p style={{ color: 'var(--beige-300)', fontSize: 17, marginBottom: 36 }}>اكتشف آلاف القطع التي تنتظرك في متجرنا</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <Link to="/shop" className="btn btn-gold btn-lg">تسوق الآن</Link>
            <Link to="/contact" className="btn btn-secondary btn-lg" style={{ color: 'var(--beige-200)', borderColor: 'rgba(255,255,255,0.3)' }}>تواصل معنا</Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── CONTACT PAGE ─────────────────────────────────────────────────────────────
export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await contactAPI.send(form);
      toast.success('✅ تم إرسال رسالتك! سنتواصل معك قريباً');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch { toast.error('خطأ في الإرسال، حاول مجدداً'); }
    finally { setLoading(false); }
  };

  return (
    <>
      <Helmet>
        <title>تواصل معنا | زاد هوم</title>
        <meta name="description" content="تواصل مع فريق زاد هوم - واتساب، بريد إلكتروني، أو أرسل لنا رسالة مباشرة. نحن هنا لمساعدتك!" />
      </Helmet>

      <div style={{ background: 'var(--brown-800)', padding: '60px 0', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 46, color: 'var(--gold-light)', marginBottom: 12 }}>تواصل معنا</h1>
        <p style={{ color: 'var(--beige-300)', fontSize: 16 }}>فريقنا جاهز للمساعدة — يومياً من 9 صباحاً حتى 11 مساءً</p>
      </div>

      <div className="container" style={{ padding: '80px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
          {/* Info */}
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--brown-800)', marginBottom: 32 }}>معلومات التواصل</h2>
            {[
              { icon: '📞', title: 'واتساب', val: '01000000000', link: 'https://wa.me/201000000000', sub: 'متاح 9 ص — 11 م يومياً' },
              { icon: '📧', title: 'البريد الإلكتروني', val: 'info@zadhome.eg', link: 'mailto:info@zadhome.eg', sub: 'نرد خلال 24 ساعة' },
              { icon: '📍', title: 'موقعنا', val: 'دمياط، مصر', link: null, sub: 'عاصمة الأثاث المصري' },
              { icon: '⏰', title: 'ساعات العمل', val: '9 صباحاً – 11 مساءً', link: null, sub: 'جميع أيام الأسبوع' },
            ].map((item, i) => (
              <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" custom={i * 0.1} viewport={{ once: true }}
                style={{ display: 'flex', gap: 20, padding: '24px 0', borderBottom: '1px solid var(--beige-200)', alignItems: 'center' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--beige-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>{item.icon}</div>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--brown-400)', marginBottom: 4 }}>{item.title}</div>
                  {item.link ? (
                    <a href={item.link} style={{ fontWeight: 700, fontSize: 17, color: 'var(--gold)', display: 'block' }}>{item.val}</a>
                  ) : (
                    <div style={{ fontWeight: 700, fontSize: 17, color: 'var(--brown-800)' }}>{item.val}</div>
                  )}
                  <div style={{ fontSize: 13, color: 'var(--brown-400)', marginTop: 2 }}>{item.sub}</div>
                </div>
              </motion.div>
            ))}

            {/* WhatsApp CTA */}
            <a href="https://wa.me/201000000000" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg" style={{ marginTop: 32, display: 'inline-flex', gap: 10, background: '#25D366' }}>
              <span>💬</span> تحدث معنا على واتساب
            </a>
          </div>

          {/* Form */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" custom={0.2} viewport={{ once: true }}>
            <div style={{ background: '#fff', borderRadius: 20, padding: 40, border: '1px solid var(--beige-200)', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--brown-800)', marginBottom: 28 }}>أرسل رسالة</h3>
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {[['name', 'الاسم', 'text'], ['email', 'البريد الإلكتروني', 'email'], ['phone', 'الهاتف (اختياري)', 'tel'], ['subject', 'الموضوع', 'text']].map(([k, l, t]) => (
                    <div key={k} className="form-group">
                      <label className="form-label">{l}</label>
                      <input className="form-input" type={t} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} required={k !== 'phone'} />
                    </div>
                  ))}
                </div>
                <div className="form-group">
                  <label className="form-label">رسالتك <span style={{ color: '#C0392B' }}>*</span></label>
                  <textarea className="form-textarea" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="اكتب رسالتك هنا..." required style={{ minHeight: 140 }} />
                </div>
                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                  {loading ? '⏳ جاري الإرسال...' : '📨 إرسال الرسالة'}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}

// ─── WISHLIST PAGE ────────────────────────────────────────────────────────────
export function WishlistPage() {
  const { items, toggle } = useWishlistStore();
  const addItem = useCartStore(s => s.addItem);
  const navigate = useNavigate();

  return (
    <>
      <Helmet><title>المفضلة | زاد هوم</title></Helmet>
      <div style={{ background: 'var(--brown-800)', padding: '48px 0', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--gold-light)' }}>قائمة المفضلة</h1>
      </div>
      <div className="container" style={{ padding: '60px 24px' }}>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: 72, marginBottom: 20 }}>🤍</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 16 }}>قائمتك فارغة</h2>
            <p style={{ color: 'var(--brown-400)', marginBottom: 28 }}>أضف منتجاتك المفضلة للقائمة لتجدها بسرعة</p>
            <Link to="/shop" className="btn btn-primary btn-lg">تصفح المتجر</Link>
          </div>
        ) : (
          <div className="products-grid">
            {items.map(p => (
              <motion.div key={p.id} className="product-card" whileHover={{ y: -10 }} onClick={() => navigate(`/product/${p.slug}`)}>
                <div className="product-img-wrap">
                  {p.primaryImage ? <img src={p.primaryImage} alt={p.nameAr} loading="lazy" /> : <div className="product-img-placeholder" style={{ background: 'linear-gradient(135deg,var(--beige-200),var(--brown-400))' }}>🛋️</div>}
                  <button className="icon-btn" onClick={e => { e.stopPropagation(); toggle(p); toast.success('تمت الإزالة من المفضلة'); }} style={{ position: 'absolute', top: 14, left: 14, opacity: 1 }}>❤️</button>
                </div>
                <div className="product-body">
                  <div className="product-name-ar">{p.nameAr}</div>
                  <div className="product-footer">
                    <span className="price-now">{p.price?.toLocaleString()} ج.م</span>
                    <button className="add-cart-btn" onClick={e => { e.stopPropagation(); addItem(p); toast.success(`✅ ${p.nameAr}`); window.dispatchEvent(new Event('open-cart')); }}>+ أضف للسلة</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─── CART PAGE ────────────────────────────────────────────────────────────────
export function CartPage() {
  const { items, removeItem, updateQty, subtotal, shipping, total } = useCartStore();
  const navigate = useNavigate();

  return (
    <>
      <Helmet><title>سلة المشتريات | زاد هوم</title></Helmet>
      <div style={{ background: 'var(--brown-800)', padding: '48px 0', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--gold-light)' }}>سلة المشتريات</h1>
      </div>
      <div className="container" style={{ padding: '60px 24px' }}>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: 72, marginBottom: 20 }}>🛒</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 16 }}>سلتك فارغة</h2>
            <Link to="/shop" className="btn btn-primary btn-lg">تسوق الآن</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 40 }}>
            <div>
              {items.map(item => (
                <div key={item.id} style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid var(--beige-200)', marginBottom: 16, display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div style={{ width: 100, height: 100, borderRadius: 10, background: 'var(--beige-100)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {item.primaryImage ? <img src={item.primaryImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /> : <span style={{ fontSize: 40 }}>🛋️</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--brown-800)', marginBottom: 4 }}>{item.nameAr}</div>
                    <div style={{ fontSize: 14, color: 'var(--brown-400)', marginBottom: 12 }}>{item.nameEn}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--beige-300)', borderRadius: 8, overflow: 'hidden' }}>
                        <button onClick={() => updateQty(item.id, item.quantity - 1)} style={{ width: 36, height: 36, background: 'var(--beige-100)', border: 'none', fontSize: 18, cursor: 'pointer' }}>−</button>
                        <span style={{ width: 44, textAlign: 'center', fontWeight: 700 }}>{item.quantity}</span>
                        <button onClick={() => updateQty(item.id, item.quantity + 1)} style={{ width: 36, height: 36, background: 'var(--beige-100)', border: 'none', fontSize: 18, cursor: 'pointer' }}>+</button>
                      </div>
                      <button onClick={() => { removeItem(item.id); toast.success('تم الحذف'); }} style={{ background: 'none', border: 'none', color: '#C0392B', cursor: 'pointer', fontSize: 14 }}>🗑️ حذف</button>
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--brown-800)', flexShrink: 0 }}>{(item.price * item.quantity).toLocaleString()} ج.م</div>
                </div>
              ))}
            </div>

            <div style={{ height: 'fit-content', position: 'sticky', top: 100 }}>
              <div style={{ background: '#fff', borderRadius: 14, padding: 28, border: '1px solid var(--beige-200)' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--brown-800)', marginBottom: 20 }}>ملخص الطلب</h3>
                {[['المجموع الفرعي', `${subtotal().toLocaleString()} ج.م`], ['الشحن', shipping() === 0 ? 'مجاني 🎉' : `${shipping()} ج.م`]].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 15, color: 'var(--brown-500)' }}>
                    <span>{k}</span><span style={{ color: v.includes('مجاني') ? 'var(--success)' : 'inherit' }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderTop: '2px solid var(--beige-200)', marginTop: 8, marginBottom: 20 }}>
                  <span style={{ fontWeight: 700, fontSize: 17, color: 'var(--brown-800)' }}>الإجمالي</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700 }}>{total().toLocaleString()} ج.م</span>
                </div>
                <button className="btn btn-primary btn-full" style={{ fontSize: 16 }} onClick={() => navigate('/checkout')}>إتمام الطلب ◄</button>
                <Link to="/shop" className="btn btn-secondary btn-full" style={{ marginTop: 12, textAlign: 'center' }}>← متابعة التسوق</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ─── ACCOUNT PAGE ─────────────────────────────────────────────────────────────
export function AccountPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <>
      <Helmet><title>حسابي | زاد هوم</title></Helmet>
      <div style={{ background: 'var(--brown-800)', padding: '48px 0', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--gold-light)' }}>حسابي</h1>
      </div>
      <div className="container" style={{ padding: '60px 24px', maxWidth: 600 }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: 40, border: '1px solid var(--beige-200)', textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--beige-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: 'var(--brown-700)', margin: '0 auto 16px' }}>
            {user?.fullName?.[0]}
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 6 }}>{user?.fullName}</h2>
          <p style={{ color: 'var(--brown-400)', marginBottom: 32 }}>{user?.email}</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/shop" className="btn btn-primary">تسوق الآن</Link>
            <Link to="/wishlist" className="btn btn-secondary">قائمتي المفضلة</Link>
            <button className="btn btn-secondary" onClick={() => { logout(); toast.success('تم تسجيل الخروج'); navigate('/'); }}>تسجيل الخروج</button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── NOT FOUND ────────────────────────────────────────────────────────────────
export function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--beige-100)' }}>
      <Helmet><title>404 — الصفحة غير موجودة | زاد هوم</title></Helmet>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', padding: 40 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 120, fontWeight: 700, color: 'var(--beige-200)', lineHeight: 1 }}>404</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--brown-800)', marginBottom: 16, marginTop: -20 }}>الصفحة غير موجودة</h1>
        <p style={{ color: 'var(--brown-400)', marginBottom: 36, fontSize: 16 }}>الصفحة التي تبحث عنها غير موجودة أو تم نقلها</p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary btn-lg">الرئيسية</Link>
          <Link to="/shop" className="btn btn-secondary btn-lg">المتجر</Link>
        </div>
      </motion.div>
    </div>
  );
}

export default AboutPage;
