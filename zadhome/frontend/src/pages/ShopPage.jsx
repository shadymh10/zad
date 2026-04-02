// ============================================================
// SHOP PAGE
// ============================================================
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { productsAPI } from '../utils/api';
import { useCartStore, useWishlistStore } from '../context/store';
import toast from 'react-hot-toast';

export function ShopPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const addItem = useCartStore(s => s.addItem);
  const { toggle, has } = useWishlistStore();
  const navigate = useNavigate();

  const filters = {
    categorySlug,
    search: searchParams.get('search') || '',
    sortBy: searchParams.get('sort') || 'default',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    page,
    pageSize: 12
  };

  useEffect(() => {
    productsAPI.getCategories().then(r => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    setPage(1);
  }, [categorySlug, searchParams.toString()]);

  useEffect(() => {
    setLoading(true);
    productsAPI.getAll({ ...filters, categorySlug: filters.categorySlug || undefined })
      .then(r => { setProducts(r.data.items); setTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [categorySlug, page, searchParams.toString()]);

  const catName = categories.find(c => c.slug === categorySlug)?.nameAr || 'جميع المنتجات';

  return (
    <>
      <Helmet>
        <title>{catName} | زاد هوم</title>
        <meta name="description" content={`تسوق ${catName} بأعلى جودة وأفضل الأسعار في زاد هوم`} />
      </Helmet>

      <div style={{ background: 'var(--brown-800)', padding: '48px 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--gold-light)', marginBottom: 10 }}>{catName}</h1>
          <div style={{ fontSize: 14, color: 'var(--brown-400)' }}>
            <Link to="/" style={{ color: 'var(--gold)' }}>الرئيسية</Link> / <Link to="/shop" style={{ color: 'var(--gold)' }}>المتجر</Link> {categorySlug && `/ ${catName}`}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '48px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 32 }}>
          {/* Sidebar */}
          <aside>
            <div style={{ background: '#fff', borderRadius: 12, padding: 24, border: '1px solid var(--beige-200)', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>الأقسام</h3>
              <Link to="/shop" style={{ display: 'block', padding: '8px 0', fontSize: 14, color: !categorySlug ? 'var(--gold)' : 'var(--brown-500)', fontWeight: !categorySlug ? 700 : 400, borderBottom: '1px solid var(--beige-100)' }}>الكل ({total})</Link>
              {categories.map(c => (
                <Link key={c.slug} to={`/shop/${c.slug}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 14, color: categorySlug === c.slug ? 'var(--gold)' : 'var(--brown-500)', fontWeight: categorySlug === c.slug ? 700 : 400, borderBottom: '1px solid var(--beige-100)' }}>
                  <span>{c.icon} {c.nameAr}</span>
                  <span style={{ color: 'var(--brown-400)', fontSize: 12 }}>{c.productCount}</span>
                </Link>
              ))}
            </div>

            <div style={{ background: '#fff', borderRadius: 12, padding: 24, border: '1px solid var(--beige-200)' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>الترتيب حسب</h3>
              {[['default', 'الافتراضي'], ['newest', 'الأحدث'], ['price_asc', 'السعر: الأقل'], ['price_desc', 'السعر: الأعلى'], ['rating', 'التقييم']].map(([val, label]) => (
                <label key={val} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', fontSize: 14, cursor: 'pointer' }}>
                  <input type="radio" name="sort" value={val} checked={filters.sortBy === val} onChange={() => setSearchParams(p => { p.set('sort', val); return p; })} />
                  {label}
                </label>
              ))}
            </div>
          </aside>

          {/* Products */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 14, color: 'var(--brown-500)' }}>{total} منتج</div>
              {filters.search && <div style={{ background: 'var(--gold-light)', padding: '4px 14px', borderRadius: 20, fontSize: 13 }}>بحث: "{filters.search}"</div>}
            </div>

            {loading ? (
              <div className="loading-center"><div className="spinner" /></div>
            ) : products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--brown-400)' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
                <p style={{ fontSize: 18, fontWeight: 700 }}>لا توجد منتجات</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map(p => (
                  <motion.div key={p.id} className="product-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} onClick={() => navigate(`/product/${p.slug}`)}>
                    <div className="product-img-wrap">
                      {p.primaryImage ? <img src={p.primaryImage} alt={p.nameAr} loading="lazy" /> : <div className="product-img-placeholder" style={{ background: 'linear-gradient(135deg,var(--beige-200),var(--brown-400))' }}>🛋️</div>}
                      <div className="product-actions-overlay">
                        <button className="icon-btn" onClick={e => { e.stopPropagation(); toggle(p); toast.success(has(p.id) ? 'تمت الإزالة' : '❤️ تمت الإضافة للمفضلة'); }}>{has(p.id) ? '❤️' : '🤍'}</button>
                      </div>
                      {p.badge && <div className="product-badge-wrap"><span className={`badge badge-${p.badge}`}>{p.badge === 'new' ? 'جديد' : p.badge === 'sale' ? 'تخفيض' : '🔥 رائج'}</span></div>}
                    </div>
                    <div className="product-body">
                      <div className="product-name-ar">{p.nameAr}</div>
                      <div className="product-name-en">{p.nameEn}</div>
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
            )}

            {/* Pagination */}
            {total > 12 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 48 }}>
                {Array.from({ length: Math.ceil(total / 12) }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} style={{ width: 40, height: 40, borderRadius: 8, border: p === page ? '2px solid var(--gold)' : '1px solid var(--beige-300)', background: p === page ? 'var(--gold)' : '#fff', color: p === page ? 'var(--brown-800)' : 'var(--brown-600)', fontWeight: p === page ? 700 : 400, cursor: 'pointer' }}>{p}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ============================================================
// LOGIN PAGE
// ============================================================
import { useAuthStore } from '../context/store';
import { authAPI } from '../utils/api';

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast.success(`أهلاً ${data.user.fullName}! 👋`);
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.message || 'خطأ في البريد أو كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    // Google OAuth flow - redirect to Google
    window.location.href = `https://accounts.google.com/o/oauth2/auth?client_id=${import.meta.env.VITE_GOOGLE_CLIENT_ID}&redirect_uri=${window.location.origin}/auth/google/callback&response_type=token&scope=openid email profile`;
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--beige-100)' }}>
      <Helmet><title>تسجيل الدخول | زاد هوم</title></Helmet>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#fff', borderRadius: 20, padding: 48, width: '100%', maxWidth: 460, boxShadow: 'var(--shadow-lg)', border: '1px solid var(--beige-200)' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <Link to="/"><div style={{ fontFamily: 'var(--font-ar)', fontSize: 28, fontWeight: 700, color: 'var(--brown-800)' }}>زاد هوم</div></Link>
          <div style={{ fontFamily: 'var(--font-classic)', fontSize: 12, letterSpacing: 3, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 16 }}>ZAD HOME</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--brown-800)' }}>تسجيل الدخول</h1>
        </div>

        <button onClick={handleGoogle} style={{ width: '100%', padding: '12px', border: '1.5px solid var(--beige-300)', borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 15, cursor: 'pointer', marginBottom: 20, transition: 'var(--transition)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--beige-50)'}
          onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
          <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          متابعة مع Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, color: 'var(--brown-400)', fontSize: 13 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--beige-200)' }} />أو<div style={{ flex: 1, height: 1, background: 'var(--beige-200)' }} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">البريد الإلكتروني</label>
            <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="example@email.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">كلمة المرور</label>
            <input className="form-input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 8 }} disabled={loading}>
            {loading ? '⏳ جاري الدخول...' : 'دخول'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--brown-500)' }}>
          ليس لديك حساب؟ <Link to="/register" style={{ color: 'var(--gold)', fontWeight: 700 }}>أنشئ حساباً</Link>
        </div>
        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <Link to="/" style={{ fontSize: 13, color: 'var(--brown-400)' }}>← العودة للرئيسية</Link>
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================
// REGISTER PAGE
// ============================================================
export function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('كلمة المرور يجب أن تكون 8 أحرف على الأقل'); return; }
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast.success('🎉 تم إنشاء حسابك بنجاح!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'خطأ في إنشاء الحساب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--beige-100)' }}>
      <Helmet><title>إنشاء حساب | زاد هوم</title></Helmet>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#fff', borderRadius: 20, padding: 48, width: '100%', maxWidth: 460, boxShadow: 'var(--shadow-lg)', border: '1px solid var(--beige-200)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/"><div style={{ fontFamily: 'var(--font-ar)', fontSize: 28, fontWeight: 700, color: 'var(--brown-800)' }}>زاد هوم</div></Link>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--brown-800)', marginTop: 12 }}>إنشاء حساب جديد</h1>
        </div>
        <form onSubmit={handleSubmit}>
          {[['fullName', 'الاسم الكامل', 'text', 'محمد أحمد'], ['email', 'البريد الإلكتروني', 'email', 'example@email.com'], ['phone', 'رقم الهاتف', 'tel', '010xxxxxxxx'], ['password', 'كلمة المرور', 'password', '8 أحرف على الأقل']].map(([key, label, type, ph]) => (
            <div key={key} className="form-group">
              <label className="form-label">{label}</label>
              <input className="form-input" type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={ph} required={key !== 'phone'} />
            </div>
          ))}
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? '⏳ جاري الإنشاء...' : 'إنشاء الحساب'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--brown-500)' }}>
          لديك حساب؟ <Link to="/login" style={{ color: 'var(--gold)', fontWeight: 700 }}>سجّل دخولك</Link>
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================
// ORDER SUCCESS PAGE
// ============================================================
export function OrderSuccessPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const { clearCart } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    clearCart();
    if (orderNumber) {
      import('../utils/api').then(({ ordersAPI }) =>
        ordersAPI.getByNumber(orderNumber).then(r => setOrder(r.data))
      );
    }
  }, [orderNumber]);

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <Helmet><title>تم الطلب بنجاح | زاد هوم</title></Helmet>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ background: '#fff', borderRadius: 20, padding: 60, textAlign: 'center', maxWidth: 600, width: '100%', border: '1px solid var(--beige-200)', boxShadow: 'var(--shadow-lg)' }}>
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, delay: 0.3 }} style={{ fontSize: 80, marginBottom: 24 }}>✅</motion.div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--brown-800)', marginBottom: 12 }}>تم استلام طلبك!</h1>
        <p style={{ color: 'var(--brown-500)', marginBottom: 32, fontSize: 16, lineHeight: 1.7 }}>شكراً لتسوقك من زاد هوم. سيتم التواصل معك قريباً لتأكيد الطلب وترتيب الشحن.</p>

        {order && (
          <div style={{ background: 'var(--beige-50)', borderRadius: 12, padding: 24, marginBottom: 32, textAlign: 'right' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, color: 'var(--brown-800)' }}>رقم الطلب</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--gold)' }}>{order.orderNumber}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--brown-500)', borderTop: '1px solid var(--beige-200)', paddingTop: 12, marginTop: 8 }}>
              {order.items?.map(item => (
                <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span>{item.productName} × {item.quantity}</span>
                  <span>{item.subtotal?.toLocaleString()} ج.م</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 15, marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--beige-200)' }}>
                <span>الإجمالي</span>
                <span>{order.total?.toLocaleString()} ج.م</span>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/shop" className="btn btn-primary">متابعة التسوق</Link>
          <Link to="/" className="btn btn-secondary">الرئيسية</Link>
        </div>
      </motion.div>
    </div>
  );
}

export default ShopPage;
