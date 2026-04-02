// ============================================================
// NAVBAR
// ============================================================
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore, useCartStore, useWishlistStore } from '../context/store';
import { authAPI } from '../utils/api';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const { user, isLoggedIn, logout } = useAuthStore();
  const totalItems = useCartStore(s => s.totalItems());
  const wishTotal = useWishlistStore(s => s.items.length);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch {}
    logout();
    toast.success('تم تسجيل الخروج');
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQ.trim())}`);
      setSearchOpen(false);
      setSearchQ('');
    }
  };

  const navLinks = [
    { to: '/', label: 'الرئيسية' },
    { to: '/shop', label: 'المتجر' },
    { to: '/shop/living-room', label: 'غرفة المعيشة' },
    { to: '/shop/bedroom', label: 'غرف النوم' },
    { to: '/shop/kids-room', label: 'أطفال' },
    { to: '/shop/kitchen-dining', label: 'المطبخ' },
    { to: '/about', label: 'عن زاد هوم' },
    { to: '/contact', label: 'تواصل معنا' },
  ];

  return (
    <>
      <div className="announcement-bar">
        🚚 شحن مجاني للطلبات فوق 5,000 جنيه &nbsp;|&nbsp; ضمان سنة كاملة على جميع المنتجات
      </div>
      <nav style={{
        position: 'sticky', top: 0, zIndex: 900,
        background: scrolled ? 'rgba(255,255,255,0.97)' : '#fff',
        borderBottom: '1px solid var(--beige-200)',
        backdropFilter: 'blur(12px)',
        boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
        transition: 'var(--transition)',
        height: 'var(--navbar-h)', display: 'flex', alignItems: 'center'
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 32, width: '100%' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0 }}>
            <span style={{ fontFamily: 'var(--font-ar)', fontSize: 24, fontWeight: 700, color: 'var(--brown-800)', lineHeight: 1 }}>زاد هوم</span>
            <span style={{ fontFamily: 'var(--font-classic)', fontSize: 11, letterSpacing: 3, color: 'var(--gold)', textTransform: 'uppercase' }}>ZAD HOME</span>
          </Link>

          {/* Desktop Links */}
          <ul style={{ display: 'flex', gap: 24, listStyle: 'none', flex: 1, flexWrap: 'nowrap' }}>
            {navLinks.map(l => (
              <li key={l.to}>
                <Link to={l.to} style={{
                  fontSize: 14, fontWeight: 500, color: location.pathname === l.to ? 'var(--brown-800)' : 'var(--brown-500)',
                  transition: 'var(--transition)', whiteSpace: 'nowrap',
                  borderBottom: location.pathname === l.to ? '2px solid var(--gold)' : '2px solid transparent',
                  paddingBottom: 3
                }}>{l.label}</Link>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
            <button className="icon-btn" onClick={() => setSearchOpen(true)} title="بحث">🔍</button>

            <Link to="/wishlist" className="icon-btn" style={{ position: 'relative' }} title="المفضلة">
              ❤️
              {wishTotal > 0 && <span style={{ position: 'absolute', top: -4, left: -4, background: 'var(--danger)', color: '#fff', borderRadius: '50%', width: 17, height: 17, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{wishTotal}</span>}
            </Link>

            <button className="icon-btn" onClick={() => window.dispatchEvent(new Event('open-cart'))} style={{ position: 'relative' }} title="السلة">
              🛒
              {totalItems > 0 && <span style={{ position: 'absolute', top: -4, left: -4, background: 'var(--gold)', color: 'var(--brown-900)', borderRadius: '50%', width: 18, height: 18, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{totalItems}</span>}
            </button>

            {isLoggedIn() ? (
              <div style={{ display: 'flex', gap: 8 }}>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="btn btn-sm btn-gold">لوحة الإدارة</Link>
                )}
                <Link to="/account" className="btn btn-sm btn-secondary">{user?.fullName?.split(' ')[0]}</Link>
                <button className="btn btn-sm" style={{ background: 'var(--beige-100)', color: 'var(--brown-600)' }} onClick={handleLogout}>خروج</button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-sm btn-primary">دخول</Link>
            )}
          </div>
        </div>
      </nav>

      {/* Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(46,33,24,0.7)', zIndex: 1500, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 120 }}
            onClick={() => setSearchOpen(false)}
          >
            <motion.form
              initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              onSubmit={handleSearch}
              style={{ background: '#fff', borderRadius: 12, padding: 32, width: '90%', maxWidth: 600, display: 'flex', gap: 12 }}
            >
              <input
                className="form-input"
                placeholder="ابحث عن أثاث، قطع ديكور..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                autoFocus
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary">بحث</button>
              <button type="button" className="btn btn-secondary" onClick={() => setSearchOpen(false)}>إغلاق</button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ============================================================
// CART SIDEBAR
// ============================================================
export function CartSidebar() {
  const [open, setOpen] = useState(false);
  const { items, removeItem, updateQty, subtotal, shipping, total } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-cart', handler);
    return () => window.removeEventListener('open-cart', handler);
  }, []);

  const handleCheckout = () => {
    setOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(46,33,24,0.5)', zIndex: 1200 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{
              position: 'fixed', top: 0, right: 0, width: 420, height: '100vh',
              background: '#fff', zIndex: 1201, display: 'flex', flexDirection: 'column',
              boxShadow: 'var(--shadow-lg)'
            }}
          >
            {/* Header */}
            <div style={{ padding: '24px 24px 16px', borderBottom: '1px solid var(--beige-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--brown-800)' }}>سلة المشتريات</div>
                <div style={{ fontFamily: 'var(--font-classic)', fontSize: 12, color: 'var(--brown-400)', letterSpacing: 2 }}>SHOPPING CART</div>
              </div>
              <button className="icon-btn" onClick={() => setOpen(false)}>✕</button>
            </div>

            {/* Items */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--brown-400)' }}>
                  <div style={{ fontSize: 56, marginBottom: 16 }}>🛒</div>
                  <p style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>سلتك فارغة</p>
                  <p style={{ fontSize: 14 }}>أضف منتجاتك المفضلة للسلة</p>
                  <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => { navigate('/shop'); setOpen(false); }}>تسوق الآن</button>
                </div>
              ) : (
                items.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--beige-100)', alignItems: 'center' }}>
                    <div style={{ width: 72, height: 72, borderRadius: 8, background: 'var(--beige-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, flexShrink: 0 }}>
                      {item.primaryImage ? <img src={item.primaryImage} alt={item.nameAr} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} /> : '🛋️'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--brown-800)', marginBottom: 4 }}>{item.nameAr}</div>
                      <div style={{ fontSize: 14, color: 'var(--gold)', fontWeight: 700 }}>{(item.price * item.quantity).toLocaleString()} ج.م</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                        <button className="icon-btn" style={{ width: 28, height: 28, fontSize: 14 }} onClick={() => updateQty(item.id, item.quantity - 1)}>−</button>
                        <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                        <button className="icon-btn" style={{ width: 28, height: 28, fontSize: 14 }} onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                      </div>
                    </div>
                    <button className="icon-btn" onClick={() => removeItem(item.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div style={{ padding: '16px 24px 28px', borderTop: '1px solid var(--beige-200)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, color: 'var(--brown-500)' }}>
                  <span>المجموع الفرعي</span><span>{subtotal().toLocaleString()} ج.م</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14, color: 'var(--brown-500)' }}>
                  <span>الشحن</span><span style={{ color: shipping() === 0 ? 'var(--success)' : 'inherit' }}>{shipping() === 0 ? 'مجاني' : `${shipping()} ج.م`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, paddingTop: 12, borderTop: '1px solid var(--beige-200)' }}>
                  <span style={{ fontWeight: 700, fontSize: 16 }}>الإجمالي</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>{total().toLocaleString()} ج.م</span>
                </div>
                <button className="btn btn-primary btn-full" onClick={handleCheckout}>إتمام الطلب ◄</button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ============================================================
// FOOTER
// ============================================================
export function Footer() {
  return (
    <footer style={{ background: 'var(--brown-900)', color: 'var(--beige-200)', padding: '80px 0 32px' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 60, marginBottom: 60 }}>
          {/* Brand */}
          <div>
            <div style={{ fontFamily: 'var(--font-ar)', fontSize: 28, fontWeight: 700, color: 'var(--gold-light)' }}>زاد هوم</div>
            <div style={{ fontFamily: 'var(--font-classic)', fontSize: 13, color: 'var(--brown-400)', letterSpacing: 3, textTransform: 'uppercase' }}>ZAD HOME</div>
            <p style={{ fontSize: 14, color: 'var(--beige-300)', lineHeight: 1.8, marginTop: 16, marginBottom: 20 }}>
              متجرك الأول للأثاث المودرن والكلاسيكي الفاخر. نقدم أجود الخامات وأرقى التصاميم لتحويل منزلك إلى تحفة فنية.
            </p>
            <div style={{ fontSize: 13, color: 'var(--beige-300)', lineHeight: 2 }}>
              <div>📞 واتساب: <a href="https://wa.me/201000000000" style={{ color: 'var(--gold)' }}>01000000000</a></div>
              <div>📧 البريد: <a href="mailto:info@zadhome.eg" style={{ color: 'var(--gold)' }}>info@zadhome.eg</a></div>
              <div>📍 دمياط، مصر</div>
            </div>
          </div>
          {/* Links */}
          {[
            { title: 'روابط سريعة', links: [['/', 'الرئيسية'], ['/shop', 'المتجر'], ['/about', 'عن زاد هوم'], ['/contact', 'تواصل معنا']] },
            { title: 'أقسام المتجر', links: [['/shop/living-room', 'غرفة المعيشة'], ['/shop/bedroom', 'غرفة النوم'], ['/shop/kids-room', 'غرفة الأطفال'], ['/shop/kitchen-dining', 'المطبخ'], ['/shop/sofas-corners', 'الكنب والركن']] },
            { title: 'خدمة العملاء', links: [['/account', 'حسابي'], ['/cart', 'سلة المشتريات'], ['/contact', 'تتبع طلبي'], ['/contact', 'سياسة الإرجاع']] },
          ].map(col => (
            <div key={col.title}>
              <div style={{ fontFamily: 'var(--font-ar)', fontSize: 16, fontWeight: 700, color: 'var(--gold-light)', marginBottom: 20 }}>{col.title}</div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map(([to, label]) => (
                  <li key={label}><Link to={to} style={{ fontSize: 14, color: 'var(--beige-300)', transition: 'color 0.3s' }} onMouseEnter={e => e.target.style.color = 'var(--gold)'} onMouseLeave={e => e.target.style.color = 'var(--beige-300)'}>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 28, display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--beige-300)', flexWrap: 'wrap', gap: 12 }}>
          <span>© 2025 زاد هوم — جميع الحقوق محفوظة</span>
          <span>💳 Visa | Mastercard | InstaPay | كاش عند الاستلام</span>
        </div>
      </div>
    </footer>
  );
}

// ============================================================
// ADMIN SIDEBAR
// ============================================================
export function AdminSidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const links = [
    { to: '/admin', icon: '📊', label: 'لوحة التحكم' },
    { to: '/admin/products', icon: '🛋️', label: 'المنتجات' },
    { to: '/admin/orders', icon: '📦', label: 'الطلبات' },
    { to: '/admin/categories', icon: '📂', label: 'الأقسام' },
    { to: '/admin/reviews', icon: '⭐', label: 'التقييمات' },
    { to: '/admin/messages', icon: '✉️', label: 'الرسائل' },
    { to: '/admin/users', icon: '👥', label: 'العملاء' },
  ];

  return (
    <aside style={{ width: 240, background: 'var(--brown-900)', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <div style={{ padding: '28px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Link to="/" style={{ display: 'block' }}>
          <div style={{ fontFamily: 'var(--font-ar)', fontSize: 20, fontWeight: 700, color: 'var(--gold-light)' }}>زاد هوم</div>
          <div style={{ fontFamily: 'var(--font-classic)', fontSize: 10, letterSpacing: 3, color: 'var(--brown-400)', textTransform: 'uppercase' }}>ZAD HOME — ADMIN</div>
        </Link>
      </div>

      <nav style={{ flex: 1, padding: '20px 12px' }}>
        {links.map(l => {
          const active = location.pathname === l.to || (l.to !== '/admin' && location.pathname.startsWith(l.to));
          return (
            <Link key={l.to} to={l.to} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
              borderRadius: 8, marginBottom: 4, fontSize: 14, fontWeight: 500,
              background: active ? 'rgba(201,169,110,0.15)' : 'transparent',
              color: active ? 'var(--gold-light)' : 'var(--beige-300)',
              transition: 'var(--transition)'
            }}>
              <span>{l.icon}</span><span>{l.label}</span>
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontSize: 13, color: 'var(--beige-300)', marginBottom: 10 }}>{user?.fullName}</div>
        <button className="btn btn-sm btn-secondary" style={{ width: '100%', color: 'var(--beige-300)', borderColor: 'rgba(255,255,255,0.2)' }} onClick={() => { logout(); navigate('/login'); }}>
          تسجيل الخروج
        </button>
      </div>
    </aside>
  );
}

export default Navbar;
