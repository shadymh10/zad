import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { ordersAPI } from '../utils/api';
import { useCartStore, useAuthStore } from '../context/store';
import toast from 'react-hot-toast';

const GOVERNORATES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'دمياط', 'الشرقية', 'القليوبية', 'كفر الشيخ', 'الغربية', 'المنوفية', 'البحيرة', 'الإسماعيلية', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'أسوان', 'الأقصر', 'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء', 'بورسعيد', 'السويس'];

const CARD_STYLE = {
  style: {
    base: {
      fontFamily: 'Tajawal, sans-serif', fontSize: '16px',
      color: '#2E2118', '::placeholder': { color: '#A0856A' }
    }
  }
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const { items, subtotal, shipping, total, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [step, setStep] = useState(1); // 1=info, 2=payment, 3=confirm
  const [loading, setLoading] = useState(false);
  const [payMethod, setPayMethod] = useState('card');
  const [order, setOrder] = useState(null);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    governorate: '',
    notes: '',
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'الاسم مطلوب';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'بريد إلكتروني غير صالح';
    if (!form.phone.trim() || form.phone.length < 10) errs.phone = 'رقم الهاتف غير صالح';
    if (!form.address.trim()) errs.address = 'العنوان مطلوب';
    if (!form.city.trim()) errs.city = 'المدينة مطلوبة';
    if (!form.governorate) errs.governorate = 'المحافظة مطلوبة';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p style={{ fontSize: 56, marginBottom: 16 }}>🛒</p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--brown-800)', marginBottom: 16 }}>سلتك فارغة</h2>
        <Link to="/shop" className="btn btn-primary">تسوق الآن</Link>
      </div>
    );
  }

  const handleCreateOrder = async () => {
    if (!validate()) { toast.error('يرجى تصحيح الأخطاء أولاً'); return; }
    setLoading(true);
    try {
      const { data } = await ordersAPI.create({
        ...form,
        paymentMethod: payMethod,
        items: items.map(i => ({ productId: i.id, quantity: i.quantity }))
      });
      setOrder(data.order);

      if (payMethod === 'card' && data.paymentIntent) {
        // Stripe payment
        const { error, paymentIntent } = await stripe.confirmCardPayment(data.paymentIntent.clientSecret, {
          payment_method: { card: elements.getElement(CardElement) }
        });
        if (error) throw new Error(error.message);
        if (paymentIntent.status === 'succeeded') {
          await ordersAPI.confirmPayment(data.paymentIntent.paymentIntentId);
        }
      }

      clearCart();
      toast.success('🎉 تم تأكيد طلبك بنجاح!');
      navigate(`/order/success/${data.order.orderNumber}`);
    } catch (err) {
      toast.error(err.message || 'حدث خطأ، يرجى المحاولة مجدداً');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ name, label, type = 'text', required = true, children }) => (
    <div className="form-group">
      <label className="form-label">{label}{required && <span style={{ color: '#C0392B' }}> *</span>}</label>
      {children || (
        <input
          className={`form-input ${errors[name] ? 'error' : ''}`}
          type={type}
          value={form[name]}
          onChange={e => { setForm(f => ({ ...f, [name]: e.target.value })); if (errors[name]) setErrors(e2 => ({ ...e2, [name]: '' })); }}
        />
      )}
      {errors[name] && <p className="form-error">{errors[name]}</p>}
    </div>
  );

  return (
    <>
      <Helmet><title>إتمام الطلب | زاد هوم</title></Helmet>

      <div style={{ background: 'var(--brown-800)', padding: '32px 0', textAlign: 'center', marginBottom: 0 }}>
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--gold-light)' }}>إتمام الطلب</h1>
          {/* Steps */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 0, marginTop: 20 }}>
            {[['1', 'بيانات التوصيل'], ['2', 'طريقة الدفع'], ['3', 'تأكيد الطلب']].map(([n, label], i) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: step >= i + 1 ? 'var(--gold)' : 'rgba(255,255,255,0.15)',
                    color: step >= i + 1 ? 'var(--brown-900)' : 'rgba(255,255,255,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 700, transition: 'var(--transition)'
                  }}>{step > i + 1 ? '✓' : n}</div>
                  <span style={{ fontSize: 13, color: step >= i + 1 ? 'var(--gold-light)' : 'rgba(255,255,255,0.4)' }}>{label}</span>
                </div>
                {i < 2 && <div style={{ width: 40, height: 1, background: 'rgba(255,255,255,0.2)', margin: '0 10px' }} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '48px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 40 }}>

          {/* LEFT - FORM */}
          <div>
            <AnimatedStep active={step === 1}>
              <div style={{ background: '#fff', borderRadius: 16, padding: 36, border: '1px solid var(--beige-200)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--brown-800)', marginBottom: 28 }}>بيانات التوصيل</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Field name="fullName" label="الاسم الكامل" />
                  <Field name="email" label="البريد الإلكتروني" type="email" />
                  <Field name="phone" label="رقم الهاتف" type="tel" />
                  <div />
                </div>
                <Field name="address" label="العنوان التفصيلي" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Field name="city" label="المدينة/المنطقة" />
                  <Field name="governorate" label="المحافظة">
                    <select className={`form-select ${errors.governorate ? 'error' : ''}`} value={form.governorate} onChange={e => setForm(f => ({ ...f, governorate: e.target.value }))}>
                      <option value="">اختر المحافظة</option>
                      {GOVERNORATES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                    {errors.governorate && <p className="form-error">{errors.governorate}</p>}
                  </Field>
                </div>
                <Field name="notes" label="ملاحظات (اختياري)" required={false}>
                  <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="أي تعليمات خاصة للتوصيل..." style={{ minHeight: 80 }} />
                </Field>
                <button className="btn btn-primary btn-lg" style={{ marginTop: 8 }} onClick={() => { if (validate()) setStep(2); }}>
                  التالي: طريقة الدفع ←
                </button>
              </div>
            </AnimatedStep>

            <AnimatedStep active={step === 2}>
              <div style={{ background: '#fff', borderRadius: 16, padding: 36, border: '1px solid var(--beige-200)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--brown-800)', marginBottom: 28 }}>طريقة الدفع</h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 32 }}>
                  {[
                    { id: 'card', icon: '💳', label: 'بطاقة بنكية (Visa / Mastercard)', desc: 'دفع آمن عبر Stripe' },
                    { id: 'instapay', icon: '📱', label: 'InstaPay', desc: 'الدفع عبر تطبيق InstaPay' },
                    { id: 'cod', icon: '💵', label: 'كاش عند الاستلام', desc: 'ادفع عند استلام الطلب' },
                  ].map(m => (
                    <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 20, border: `2px solid ${payMethod === m.id ? 'var(--gold)' : 'var(--beige-200)'}`, borderRadius: 12, cursor: 'pointer', background: payMethod === m.id ? 'rgba(201,169,110,0.06)' : '#fff', transition: 'var(--transition)' }}>
                      <input type="radio" name="pay" value={m.id} checked={payMethod === m.id} onChange={() => setPayMethod(m.id)} style={{ accentColor: 'var(--gold)' }} />
                      <span style={{ fontSize: 26 }}>{m.icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--brown-800)' }}>{m.label}</div>
                        <div style={{ fontSize: 13, color: 'var(--brown-400)' }}>{m.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {payMethod === 'card' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--beige-50)', border: '1.5px solid var(--beige-300)', borderRadius: 10, padding: 20, marginBottom: 24 }}>
                    <div style={{ fontSize: 13, color: 'var(--brown-500)', marginBottom: 12 }}>بيانات البطاقة (تجريبي: 4242 4242 4242 4242)</div>
                    <CardElement options={CARD_STYLE} />
                  </motion.div>
                )}

                {payMethod === 'instapay' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--beige-50)', border: '1.5px solid var(--beige-300)', borderRadius: 10, padding: 24, marginBottom: 24, textAlign: 'center' }}>
                    <div style={{ fontSize: 14, color: 'var(--brown-700)', fontWeight: 600, marginBottom: 8 }}>حوّل المبلغ على رقم InstaPay</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--brown-800)', letterSpacing: 3, marginBottom: 8 }}>010-XXXX-XXXX</div>
                    <div style={{ fontSize: 13, color: 'var(--brown-400)' }}>أرسل لقطة شاشة بعد التحويل عبر واتساب</div>
                  </motion.div>
                )}

                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-secondary" onClick={() => setStep(1)}>← السابق</button>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setStep(3)}>مراجعة الطلب ←</button>
                </div>
              </div>
            </AnimatedStep>

            <AnimatedStep active={step === 3}>
              <div style={{ background: '#fff', borderRadius: 16, padding: 36, border: '1px solid var(--beige-200)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--brown-800)', marginBottom: 28 }}>مراجعة وتأكيد الطلب</h2>

                {/* Delivery summary */}
                <div style={{ background: 'var(--beige-50)', borderRadius: 12, padding: 20, marginBottom: 20, border: '1px solid var(--beige-200)' }}>
                  <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 15 }}>بيانات التوصيل</div>
                  <div style={{ fontSize: 14, color: 'var(--brown-600)', lineHeight: 1.8 }}>
                    <div><strong>{form.fullName}</strong></div>
                    <div>{form.phone} | {form.email}</div>
                    <div>{form.address}، {form.city}، {form.governorate}</div>
                    {form.notes && <div style={{ color: 'var(--brown-400)', marginTop: 6 }}>ملاحظة: {form.notes}</div>}
                  </div>
                </div>

                {/* Payment summary */}
                <div style={{ background: 'var(--beige-50)', borderRadius: 12, padding: 20, marginBottom: 28, border: '1px solid var(--beige-200)' }}>
                  <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 15 }}>طريقة الدفع</div>
                  <div style={{ fontSize: 14, color: 'var(--brown-600)' }}>
                    {payMethod === 'card' ? '💳 بطاقة بنكية' : payMethod === 'instapay' ? '📱 InstaPay' : '💵 كاش عند الاستلام'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-secondary" onClick={() => setStep(2)}>← السابق</button>
                  <button className="btn btn-gold" style={{ flex: 1, fontSize: 17 }} onClick={handleCreateOrder} disabled={loading || !stripe}>
                    {loading ? '⏳ جاري تأكيد الطلب...' : `✅ تأكيد الطلب — ${total().toLocaleString()} ج.م`}
                  </button>
                </div>
                <p style={{ fontSize: 12, color: 'var(--brown-400)', textAlign: 'center', marginTop: 14 }}>🔒 جميع بياناتك محمية بتشفير SSL</p>
              </div>
            </AnimatedStep>
          </div>

          {/* RIGHT - ORDER SUMMARY */}
          <div>
            <div style={{ background: '#fff', borderRadius: 16, padding: 28, border: '1px solid var(--beige-200)', position: 'sticky', top: 100 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--brown-800)', marginBottom: 20 }}>ملخص الطلب</h3>

              <div style={{ marginBottom: 20 }}>
                {items.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--beige-100)', alignItems: 'center' }}>
                    <div style={{ width: 56, height: 56, borderRadius: 8, background: 'var(--beige-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                      {item.primaryImage ? <img src={item.primaryImage} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} alt="" /> : '🛋️'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--brown-800)', lineHeight: 1.3 }}>{item.nameAr}</div>
                      <div style={{ fontSize: 12, color: 'var(--brown-400)' }}>× {item.quantity}</div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--brown-800)', flexShrink: 0 }}>{(item.price * item.quantity).toLocaleString()} ج.م</div>
                  </div>
                ))}
              </div>

              <div style={{ fontSize: 14, color: 'var(--brown-500)' }}>
                {[['المجموع الفرعي', `${subtotal().toLocaleString()} ج.م`], ['الشحن', shipping() === 0 ? 'مجاني 🎉' : `${shipping()} ج.م`]].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span>{k}</span><span style={{ color: v.includes('مجاني') ? 'var(--success)' : 'inherit' }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, borderTop: '2px solid var(--beige-200)', marginTop: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--brown-800)' }}>الإجمالي</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: 'var(--brown-800)' }}>{total().toLocaleString()} ج.م</span>
                </div>
              </div>

              <div style={{ marginTop: 20, padding: 14, background: 'rgba(201,169,110,0.08)', borderRadius: 10, border: '1px solid rgba(201,169,110,0.2)', fontSize: 12, color: 'var(--brown-500)' }}>
                🚚 {shipping() === 0 ? 'شحن مجاني على طلبك' : `أضف ${(5000 - subtotal()).toLocaleString()} ج.م للحصول على شحن مجاني`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function AnimatedStep({ active, children }) {
  if (!active) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      {children}
    </motion.div>
  );
}
