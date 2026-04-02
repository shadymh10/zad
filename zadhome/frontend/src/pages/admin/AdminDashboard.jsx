import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { adminAPI, productsAPI, ordersAPI, reviewsAPI, contactAPI, uploadAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminCard = ({ title, value, icon, color, sub }) => (
  <div style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid var(--beige-200)', display: 'flex', alignItems: 'center', gap: 20 }}>
    <div style={{ width: 56, height: 56, borderRadius: 14, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0 }}>{icon}</div>
    <div>
      <div style={{ fontSize: 13, color: 'var(--brown-400)', marginBottom: 4 }}>{title}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 700, color: 'var(--brown-800)', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: color, marginTop: 4 }}>{sub}</div>}
    </div>
  </div>
);

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
export function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminAPI.stats().then(r => setStats(r.data)).catch(() => toast.error('خطأ في تحميل الإحصائيات'));
  }, []);

  if (!stats) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div style={{ padding: 40 }}>
      <Helmet><title>لوحة التحكم | زاد هوم</title></Helmet>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--brown-800)', marginBottom: 8 }}>لوحة التحكم</h1>
      <p style={{ color: 'var(--brown-400)', marginBottom: 36, fontSize: 14 }}>مرحباً بك في لوحة تحكم زاد هوم</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 40 }}>
        <AdminCard title="إجمالي الطلبات" value={stats.totalOrders} icon="📦" color="#8B6E54" sub={`+${stats.monthOrders} هذا الشهر`} />
        <AdminCard title="الإيرادات الكلية" value={`${stats.totalRevenue?.toLocaleString()} ج.م`} icon="💰" color="#C9A96E" sub={`${stats.monthRevenue?.toLocaleString()} هذا الشهر`} />
        <AdminCard title="المنتجات النشطة" value={stats.totalProducts} icon="🛋️" color="#6B5240" sub={stats.lowStock > 0 ? `⚠️ ${stats.lowStock} منخفض المخزون` : '✅ المخزون جيد'} />
        <AdminCard title="العملاء" value={stats.totalCustomers} icon="👥" color="#A0856A" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 40 }}>
        <AdminCard title="تقييمات قيد المراجعة" value={stats.pendingReviews} icon="⭐" color="#C9A96E" />
        <AdminCard title="رسائل غير مقروءة" value={stats.unreadMessages} icon="✉️" color="#8B6E54" />
        <AdminCard title="طلبات هذا الشهر" value={stats.monthOrders} icon="📅" color="#6B5240" />
      </div>

      {/* Recent Orders */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--beige-200)', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--beige-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontWeight: 700, fontSize: 16, color: 'var(--brown-800)' }}>أحدث الطلبات</h3>
          <Link to="/admin/orders" style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 600 }}>عرض الكل</Link>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--beige-50)' }}>
            {['رقم الطلب', 'العميل', 'المبلغ', 'الحالة', 'التاريخ'].map(h => (
              <th key={h} style={{ padding: '12px 20px', textAlign: 'right', fontSize: 13, color: 'var(--brown-500)', fontWeight: 600 }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {stats.recentOrders?.map(o => (
              <tr key={o.id} style={{ borderTop: '1px solid var(--beige-100)' }}>
                <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 700, color: 'var(--gold)' }}>{o.orderNumber}</td>
                <td style={{ padding: '14px 20px', fontSize: 14, color: 'var(--brown-700)' }}>{o.fullName}</td>
                <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 600 }}>{o.total?.toLocaleString()} ج.م</td>
                <td style={{ padding: '14px 20px' }}><OrderStatusBadge status={o.orderStatus} /></td>
                <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--brown-400)' }}>{new Date(o.createdAt).toLocaleDateString('ar-EG')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── PRODUCTS LIST ─────────────────────────────────────────────────────────────
export function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    productsAPI.getAll({ page, pageSize: 15, search }).then(r => {
      setProducts(r.data.items); setTotal(r.data.total);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, search]);

  const handleDelete = async (id, name) => {
    if (!confirm(`هل تريد حذف "${name}"؟`)) return;
    try {
      await productsAPI.delete(id);
      toast.success('تم حذف المنتج');
      load();
    } catch { toast.error('خطأ في الحذف'); }
  };

  return (
    <div style={{ padding: 40 }}>
      <Helmet><title>المنتجات | إدارة زاد هوم</title></Helmet>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)' }}>المنتجات</h1>
          <p style={{ color: 'var(--brown-400)', fontSize: 14, marginTop: 4 }}>{total} منتج إجمالاً</p>
        </div>
        <Link to="/admin/products/new" className="btn btn-primary">+ إضافة منتج جديد</Link>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--beige-200)', marginBottom: 20, padding: 16 }}>
        <input className="form-input" placeholder="🔍 بحث في المنتجات..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ maxWidth: 360 }} />
      </div>

      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--beige-200)', overflow: 'hidden' }}>
        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--beige-50)' }}>
              {['المنتج', 'القسم', 'السعر', 'المخزون', 'التقييم', 'الحالة', 'إجراءات'].map(h => (
                <th key={h} style={{ padding: '13px 16px', textAlign: 'right', fontSize: 13, color: 'var(--brown-500)', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={{ borderTop: '1px solid var(--beige-100)' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 8, background: 'var(--beige-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                        {p.primaryImage ? <img src={p.primaryImage} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} alt="" /> : '🛋️'}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--brown-800)' }}>{p.nameAr}</div>
                        <div style={{ fontSize: 12, color: 'var(--brown-400)' }}>{p.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: 'var(--brown-500)' }}>{p.categoryNameAr}</td>
                  <td style={{ padding: '14px 16px', fontSize: 14, fontWeight: 700, color: 'var(--brown-800)', whiteSpace: 'nowrap' }}>
                    {p.price?.toLocaleString()} ج.م
                    {p.oldPrice && <div style={{ fontSize: 11, color: 'var(--brown-400)', textDecoration: 'line-through' }}>{p.oldPrice?.toLocaleString()}</div>}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: p.stock <= 5 ? '#C0392B' : p.stock <= 20 ? '#E67E22' : 'var(--success)' }}>{p.stock}</span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: 'var(--gold)' }}>{'⭐'.repeat(Math.round(p.rating || 0))} {p.rating}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: p.isFeatured ? 'rgba(201,169,110,0.15)' : 'var(--beige-100)', color: p.isFeatured ? 'var(--brown-600)' : 'var(--brown-400)' }}>
                      {p.isFeatured ? '⭐ مميز' : 'عادي'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/admin/products/${p.id}/edit`} className="btn btn-sm btn-secondary">تعديل</Link>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id, p.nameAr)}>حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > 15 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 28 }}>
          {Array.from({ length: Math.ceil(total / 15) }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} style={{ width: 38, height: 38, borderRadius: 8, border: p === page ? '2px solid var(--gold)' : '1px solid var(--beige-300)', background: p === page ? 'var(--gold)' : '#fff', fontWeight: p === page ? 700 : 400, cursor: 'pointer' }}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── PRODUCT FORM ─────────────────────────────────────────────────────────────
export function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '',
    categoryId: '', price: '', oldPrice: '', stock: '', sku: '',
    badge: '', isActive: true, isFeatured: false,
    material: '', dimensions: '', color: '', weight: '',
    imageUrls: []
  });

  useEffect(() => {
    adminAPI.getCategories().then(r => setCategories(r.data));
    if (isEdit) {
      productsAPI.getAll({ search: '' }).then(r => {
        // load by id from products list - in real app use GET /products/:id
      });
    }
  }, [id]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    setUploading(true);
    try {
      const urls = await Promise.all(files.map(f => uploadAPI.productImage(f).then(r => r.data.url)));
      setForm(f => ({ ...f, imageUrls: [...f.imageUrls, ...urls] }));
      toast.success(`✅ تم رفع ${urls.length} صورة`);
    } catch { toast.error('خطأ في رفع الصور'); }
    finally { setUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nameAr || !form.nameEn || !form.categoryId || !form.price) {
      toast.error('يرجى ملء جميع الحقول المطلوبة'); return;
    }
    setLoading(true);
    try {
      const payload = { ...form, categoryId: parseInt(form.categoryId), price: parseFloat(form.price), oldPrice: form.oldPrice ? parseFloat(form.oldPrice) : null, stock: parseInt(form.stock) || 0, weight: form.weight ? parseFloat(form.weight) : null };
      if (isEdit) { await productsAPI.update(id, payload); toast.success('✅ تم تحديث المنتج'); }
      else { await productsAPI.create(payload); toast.success('✅ تم إضافة المنتج'); }
      navigate('/admin/products');
    } catch (err) { toast.error(err.message || 'خطأ في الحفظ'); }
    finally { setLoading(false); }
  };

  const F = ({ label, name, type = 'text', required, half, opts }) => (
    <div className="form-group" style={half ? { gridColumn: 'span 1' } : {}}>
      <label className="form-label">{label}{required && <span style={{ color: '#C0392B' }}> *</span>}</label>
      {opts ? (
        <select className="form-select" value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}>
          <option value="">اختر...</option>
          {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ) : type === 'textarea' ? (
        <textarea className="form-textarea" value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} />
      ) : type === 'checkbox' ? (
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.checked }))} style={{ accentColor: 'var(--gold)', width: 18, height: 18 }} />
          <span style={{ fontSize: 14 }}>{label}</span>
        </label>
      ) : (
        <input className="form-input" type={type} value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} />
      )}
    </div>
  );

  return (
    <div style={{ padding: 40, maxWidth: 900 }}>
      <Helmet><title>{isEdit ? 'تعديل المنتج' : 'إضافة منتج'} | زاد هوم</title></Helmet>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)' }}>{isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h1>
        <Link to="/admin/products" className="btn btn-secondary">← رجوع</Link>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div style={{ background: '#fff', borderRadius: 14, padding: 28, border: '1px solid var(--beige-200)', marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--brown-700)' }}>المعلومات الأساسية</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <F label="اسم المنتج (عربي)" name="nameAr" required />
            <F label="اسم المنتج (إنجليزي)" name="nameEn" required />
            <F label="القسم" name="categoryId" required opts={categories.map(c => [c.id, c.nameAr])} />
            <F label="كود المنتج (SKU)" name="sku" />
          </div>
          <F label="الوصف (عربي)" name="descriptionAr" type="textarea" />
          <F label="الوصف (إنجليزي)" name="descriptionEn" type="textarea" />
        </div>

        {/* Price & Stock */}
        <div style={{ background: '#fff', borderRadius: 14, padding: 28, border: '1px solid var(--beige-200)', marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--brown-700)' }}>السعر والمخزون</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <F label="السعر (ج.م)" name="price" type="number" required />
            <F label="السعر القديم (ج.م)" name="oldPrice" type="number" />
            <F label="الكمية في المخزون" name="stock" type="number" />
            <F label="الشارة" name="badge" opts={[['', 'بدون'], ['new', 'جديد'], ['sale', 'تخفيض'], ['hot', 'رائج']]} />
          </div>
          <div style={{ display: 'flex', gap: 32, marginTop: 8 }}>
            <F label="منتج نشط" name="isActive" type="checkbox" />
            <F label="منتج مميز (يظهر في الرئيسية)" name="isFeatured" type="checkbox" />
          </div>
        </div>

        {/* Specs */}
        <div style={{ background: '#fff', borderRadius: 14, padding: 28, border: '1px solid var(--beige-200)', marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--brown-700)' }}>المواصفات</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <F label="الخامة" name="material" />
            <F label="الأبعاد" name="dimensions" />
            <F label="اللون" name="color" />
            <F label="الوزن (كجم)" name="weight" type="number" />
          </div>
        </div>

        {/* Images */}
        <div style={{ background: '#fff', borderRadius: 14, padding: 28, border: '1px solid var(--beige-200)', marginBottom: 28 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--brown-700)' }}>صور المنتج</h3>
          <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, border: '2px dashed var(--beige-300)', borderRadius: 12, cursor: 'pointer', marginBottom: 16, background: 'var(--beige-50)' }}>
            <span style={{ fontSize: 40, marginBottom: 10 }}>📸</span>
            <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--brown-700)' }}>{uploading ? 'جاري الرفع...' : 'انقر لرفع الصور'}</span>
            <span style={{ fontSize: 13, color: 'var(--brown-400)', marginTop: 6 }}>JPG, PNG, WEBP — حتى 5MB لكل صورة</span>
            <input type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
          {form.imageUrls.length > 0 && (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {form.imageUrls.map((url, i) => (
                <div key={i} style={{ position: 'relative' }}>
                  <img src={url} style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 10, border: i === 0 ? '3px solid var(--gold)' : '1px solid var(--beige-200)' }} alt="" />
                  {i === 0 && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'var(--gold)', color: 'var(--brown-900)', fontSize: 10, fontWeight: 700, textAlign: 'center', borderRadius: '0 0 9px 9px' }}>رئيسية</div>}
                  <button type="button" onClick={() => setForm(f => ({ ...f, imageUrls: f.imageUrls.filter((_, j) => j !== i) }))}
                    style={{ position: 'absolute', top: -6, right: -6, background: '#C0392B', color: '#fff', border: 'none', borderRadius: '50%', width: 22, height: 22, fontSize: 12, cursor: 'pointer' }}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>{loading ? '⏳ جاري الحفظ...' : isEdit ? '✅ حفظ التعديلات' : '✅ إضافة المنتج'}</button>
          <Link to="/admin/products" className="btn btn-secondary btn-lg">إلغاء</Link>
        </div>
      </form>
    </div>
  );
}

// ─── ORDERS ───────────────────────────────────────────────────────────────────
export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    ordersAPI.getAll({ page, size: 20, status: statusFilter || undefined })
      .then(r => { setOrders(r.data.items); setTotal(r.data.total); });
  }, [page, statusFilter]);

  const handleStatus = async (id, status) => {
    try { await ordersAPI.updateStatus(id, status); toast.success('✅ تم تحديث الحالة'); setOrders(o => o.map(x => x.id === id ? { ...x, orderStatus: status } : x)); }
    catch { toast.error('خطأ في التحديث'); }
  };

  const handleDelete = async (id, num) => {
    if (!confirm(`حذف الطلب ${num}؟`)) return;
    try { await ordersAPI.delete(id); toast.success('تم الحذف'); setOrders(o => o.filter(x => x.id !== id)); }
    catch { toast.error('خطأ في الحذف'); }
  };

  const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div style={{ padding: 40 }}>
      <Helmet><title>الطلبات | إدارة زاد هوم</title></Helmet>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)' }}>الطلبات ({total})</h1>
        <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 200 }}>
          <option value="">جميع الحالات</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--beige-200)', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
          <thead><tr style={{ background: 'var(--beige-50)' }}>
            {['رقم الطلب', 'العميل', 'المبلغ', 'الدفع', 'حالة الطلب', 'التاريخ', 'إجراءات'].map(h => (
              <th key={h} style={{ padding: '13px 16px', textAlign: 'right', fontSize: 13, color: 'var(--brown-500)', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} style={{ borderTop: '1px solid var(--beige-100)' }}>
                <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--gold)', fontSize: 14 }}>{o.orderNumber}</td>
                <td style={{ padding: '14px 16px', fontSize: 14 }}>
                  <div style={{ fontWeight: 600, color: 'var(--brown-800)' }}>{o.fullName}</div>
                  <div style={{ fontSize: 12, color: 'var(--brown-400)' }}>{o.phone}</div>
                </td>
                <td style={{ padding: '14px 16px', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>{o.total?.toLocaleString()} ج.م</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: o.paymentStatus === 'paid' ? 'rgba(39,174,96,0.1)' : 'rgba(192,57,43,0.1)', color: o.paymentStatus === 'paid' ? 'var(--success)' : '#C0392B', fontWeight: 600 }}>
                    {o.paymentStatus === 'paid' ? '✅ مدفوع' : o.paymentStatus === 'pending' ? '⏳ معلق' : '❌ فشل'}
                  </span>
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <select value={o.orderStatus} onChange={e => handleStatus(o.id, e.target.value)} style={{ border: '1px solid var(--beige-300)', borderRadius: 6, padding: '4px 8px', fontSize: 12, fontFamily: 'var(--font-ar)', background: '#fff', cursor: 'pointer' }}>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
                  </select>
                </td>
                <td style={{ padding: '14px 16px', fontSize: 13, color: 'var(--brown-400)', whiteSpace: 'nowrap' }}>{new Date(o.createdAt).toLocaleDateString('ar-EG')}</td>
                <td style={{ padding: '14px 16px' }}>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(o.id, o.orderNumber)}>حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── REVIEWS ─────────────────────────────────────────────────────────────────
export function AdminReviews() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    adminAPI.pendingReviews().then(r => setReviews(r.data));
  }, []);

  const approve = async (id) => {
    try { await reviewsAPI.approve(id); setReviews(r => r.filter(x => x.id !== id)); toast.success('✅ تم الموافقة على التقييم'); }
    catch { toast.error('خطأ'); }
  };

  const reject = async (id) => {
    try { await reviewsAPI.delete(id); setReviews(r => r.filter(x => x.id !== id)); toast.success('تم حذف التقييم'); }
    catch { toast.error('خطأ'); }
  };

  return (
    <div style={{ padding: 40 }}>
      <Helmet><title>التقييمات | إدارة زاد هوم</title></Helmet>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 28 }}>التقييمات قيد المراجعة ({reviews.length})</h1>
      {reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--brown-400)' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>⭐</div>
          <p style={{ fontSize: 18 }}>لا توجد تقييمات تنتظر المراجعة</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {reviews.map(r => (
            <div key={r.id} style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid var(--beige-200)', display: 'flex', gap: 20, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--brown-800)' }}>{r.user?.fullName}</div>
                  <span style={{ color: 'var(--gold)', fontSize: 14 }}>{'⭐'.repeat(r.rating)}</span>
                  <span style={{ fontSize: 12, color: 'var(--brown-400)' }}>{new Date(r.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--brown-500)', marginBottom: 6 }}>المنتج: <strong>{r.product?.nameAr}</strong></div>
                {r.comment && <p style={{ fontSize: 15, color: 'var(--brown-700)', lineHeight: 1.6 }}>{r.comment}</p>}
              </div>
              <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
                <button className="btn btn-sm" style={{ background: '#27AE60', color: '#fff' }} onClick={() => approve(r.id)}>✅ موافقة</button>
                <button className="btn btn-sm btn-danger" onClick={() => reject(r.id)}>🗑️ رفض</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MESSAGES ────────────────────────────────────────────────────────────────
export function AdminMessages() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    contactAPI.getAll().then(r => setMessages(r.data.items));
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <Helmet><title>الرسائل | إدارة زاد هوم</title></Helmet>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 28 }}>رسائل العملاء ({messages.length})</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {messages.map(m => (
          <div key={m.id} style={{ background: '#fff', borderRadius: 12, padding: 24, border: `1px solid ${!m.isRead ? 'var(--gold)' : 'var(--beige-200)'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ fontWeight: 700, color: 'var(--brown-800)', fontSize: 15 }}>{m.name}</div>
                <a href={`mailto:${m.email}`} style={{ color: 'var(--gold)', fontSize: 13 }}>{m.email}</a>
                {m.phone && <a href={`tel:${m.phone}`} style={{ color: 'var(--brown-400)', fontSize: 13 }}>{m.phone}</a>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--brown-400)' }}>{new Date(m.createdAt).toLocaleDateString('ar-EG')}</div>
            </div>
            {m.subject && <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--brown-700)', marginBottom: 8 }}>الموضوع: {m.subject}</div>}
            <p style={{ fontSize: 15, color: 'var(--brown-600)', lineHeight: 1.7 }}>{m.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── USERS ────────────────────────────────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    adminAPI.users().then(r => { setUsers(r.data.items); setTotal(r.data.total); });
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <Helmet><title>العملاء | إدارة زاد هوم</title></Helmet>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 28 }}>العملاء ({total})</h1>
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--beige-200)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--beige-50)' }}>
            {['العميل', 'البريد', 'الهاتف', 'الدور', 'تاريخ التسجيل'].map(h => (
              <th key={h} style={{ padding: '13px 16px', textAlign: 'right', fontSize: 13, color: 'var(--brown-500)', fontWeight: 600 }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderTop: '1px solid var(--beige-100)' }}>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--beige-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: 'var(--brown-700)' }}>{u.fullName?.[0]}</div>
                    <span style={{ fontWeight: 600, color: 'var(--brown-800)', fontSize: 14 }}>{u.fullName}</span>
                  </div>
                </td>
                <td style={{ padding: '14px 16px', fontSize: 13, color: 'var(--brown-500)' }}>{u.email}</td>
                <td style={{ padding: '14px 16px', fontSize: 13, color: 'var(--brown-500)' }}>{u.phone || '—'}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 12px', borderRadius: 20, background: u.role === 'admin' ? 'rgba(201,169,110,0.2)' : 'var(--beige-100)', color: u.role === 'admin' ? 'var(--brown-700)' : 'var(--brown-400)' }}>
                    {u.role === 'admin' ? '👑 مدير' : 'عميل'}
                  </span>
                </td>
                <td style={{ padding: '14px 16px', fontSize: 13, color: 'var(--brown-400)' }}>{new Date(u.createdAt).toLocaleDateString('ar-EG')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── CATEGORIES ───────────────────────────────────────────────────────────────
export function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ nameAr: '', nameEn: '', slug: '', icon: '', isActive: true, sortOrder: 0 });
  const [editing, setEditing] = useState(null);

  const load = () => adminAPI.getCategories().then(r => setCats(r.data));
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (editing) { await adminAPI.updateCategory(editing, form); toast.success('✅ تم التحديث'); }
      else { await adminAPI.createCategory(form); toast.success('✅ تم الإضافة'); }
      setForm({ nameAr: '', nameEn: '', slug: '', icon: '', isActive: true, sortOrder: 0 });
      setEditing(null);
      load();
    } catch { toast.error('خطأ في الحفظ'); }
  };

  return (
    <div style={{ padding: 40 }}>
      <Helmet><title>الأقسام | إدارة زاد هوم</title></Helmet>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 28 }}>إدارة الأقسام</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 32 }}>
        {/* List */}
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--beige-200)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--beige-50)' }}>
              {['القسم', 'المنتجات', 'الترتيب', 'الحالة', ''].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'right', fontSize: 13, color: 'var(--brown-500)', fontWeight: 600 }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {cats.map(c => (
                <tr key={c.id} style={{ borderTop: '1px solid var(--beige-100)' }}>
                  <td style={{ padding: '13px 16px' }}><span style={{ fontSize: 18, marginLeft: 8 }}>{c.icon}</span><strong>{c.nameAr}</strong></td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--brown-400)' }}>{c.productCount || 0}</td>
                  <td style={{ padding: '13px 16px', fontSize: 13 }}>{c.sortOrder}</td>
                  <td style={{ padding: '13px 16px' }}><span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, background: c.isActive ? 'rgba(39,174,96,0.1)' : 'var(--beige-100)', color: c.isActive ? 'var(--success)' : 'var(--brown-400)', fontWeight: 600 }}>{c.isActive ? 'نشط' : 'مخفي'}</span></td>
                  <td style={{ padding: '13px 16px' }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => { setEditing(c.id); setForm({ nameAr: c.nameAr, nameEn: c.nameEn, slug: c.slug, icon: c.icon || '', isActive: c.isActive, sortOrder: c.sortOrder }); }}>تعديل</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Form */}
        <div style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid var(--beige-200)', height: 'fit-content' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--brown-700)' }}>{editing ? 'تعديل القسم' : 'إضافة قسم جديد'}</h3>
          {[['nameAr', 'الاسم (عربي)'], ['nameEn', 'الاسم (إنجليزي)'], ['slug', 'Slug (URL)'], ['icon', 'الأيقونة (إيموجي)'], ['sortOrder', 'الترتيب']].map(([k, l]) => (
            <div key={k} className="form-group">
              <label className="form-label">{l}</label>
              <input className="form-input" value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} type={k === 'sortOrder' ? 'number' : 'text'} />
            </div>
          ))}
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} style={{ accentColor: 'var(--gold)', width: 18, height: 18 }} />
              <span className="form-label" style={{ margin: 0 }}>قسم نشط</span>
            </label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={save}>{editing ? '✅ حفظ التعديل' : '+ إضافة'}</button>
            {editing && <button className="btn btn-secondary" onClick={() => { setEditing(null); setForm({ nameAr: '', nameEn: '', slug: '', icon: '', isActive: true, sortOrder: 0 }); }}>إلغاء</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

// Helpers
function OrderStatusBadge({ status }) {
  const map = { pending: ['⏳ معلق', '#E67E22'], confirmed: ['✅ مؤكد', '#27AE60'], processing: ['🔧 يُجهَّز', '#8B6E54'], shipped: ['🚚 شُحن', '#2980B9'], delivered: ['📦 تسلّم', '#27AE60'], cancelled: ['❌ ملغي', '#C0392B'] };
  const [label, color] = map[status] || ['—', '#999'];
  return <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: `${color}18`, color }}>{label}</span>;
}

function statusLabel(s) {
  return { pending: 'معلق', confirmed: 'مؤكد', processing: 'يُجهَّز', shipped: 'شُحن', delivered: 'تسلّم', cancelled: 'ملغي' }[s] || s;
}
