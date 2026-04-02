# 🏠 زاد هوم — ZAD HOME
## متجر أثاث مودرن وكلاسيكي فاخر

---

## 🗂️ هيكل المشروع

```
zadhome/
├── database/
│   └── schema.sql              ← MySQL schema كامل + بيانات ابتدائية
├── backend/                    ← ASP.NET Core 8 Web API
│   ├── Controllers/
│   │   └── Controllers.cs      ← Auth, Products, Orders, Admin, Upload, Contact
│   ├── Data/
│   │   └── AppDbContext.cs     ← EF Core DbContext
│   ├── DTOs/
│   │   └── DTOs.cs             ← جميع DTOs
│   ├── Middleware/
│   │   └── Middleware.cs       ← Exception, RateLimit, SecurityHeaders
│   ├── Models/
│   │   └── Models.cs           ← جميع Models
│   ├── Services/
│   │   ├── AuthService.cs      ← JWT + BCrypt + Google OAuth
│   │   └── Services.cs         ← Products, Orders, Payment, File
│   ├── Program.cs
│   ├── appsettings.json        ← ⚠️ يجب تعبئته بالبيانات الحقيقية
│   └── ZadHome.API.csproj
└── frontend/                   ← React 18 + Vite
    ├── src/
    │   ├── assets/
    │   │   └── main.css        ← Design System كامل
    │   ├── components/
    │   │   └── Navbar.jsx      ← Navbar, CartSidebar, Footer, AdminSidebar
    │   ├── context/
    │   │   └── store.js        ← Zustand: Auth, Cart, Wishlist
    │   ├── pages/
    │   │   ├── HomePage.jsx    ← الرئيسية مع animations
    │   │   ├── ShopPage.jsx    ← المتجر مع فلتر وبحث
    │   │   ├── ProductPage.jsx ← تفاصيل المنتج + تقييمات
    │   │   ├── CheckoutPage.jsx← Stripe + InstaPay + COD
    │   │   ├── AboutPage.jsx   ← عن + تواصل + wishlist + cart + account + 404
    │   │   └── admin/
    │   │       └── AdminDashboard.jsx ← لوحة إدارة كاملة
    │   ├── utils/
    │   │   └── api.js          ← Axios client + جميع API functions
    │   └── App.jsx             ← Router + Layouts
    ├── .env.example
    ├── package.json
    └── vite.config.js
```

---

## 🚀 خطوات التشغيل

### 1. إعداد قاعدة البيانات MySQL

```bash
mysql -u root -p < database/schema.sql
```

### 2. إعداد Backend

```bash
cd backend

# عدّل appsettings.json وضع:
# - ConnectionStrings:DefaultConnection  ← بيانات MySQL
# - Jwt:Key                             ← مفتاح سري قوي (32+ حرف)
# - Google:ClientId                     ← من Google Cloud Console
# - Stripe:SecretKey                    ← من Stripe Dashboard
# - Stripe:PublishableKey
# - AllowedOrigins                      ← http://localhost:3000

dotnet restore
dotnet run
# API يعمل على: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

### 3. إعداد Frontend

```bash
cd frontend

cp .env.example .env
# عدّل .env وضع:
# VITE_STRIPE_KEY=pk_test_...
# VITE_GOOGLE_CLIENT_ID=...

npm install
npm run dev
# الموقع يعمل على: http://localhost:3000
```

### 4. تسجيل الدخول للأدمن

```
البريد:      admin@zadhome.eg
كلمة المرور: Admin@123
```

---

## 🔑 المفاتيح المطلوبة

### Google OAuth
1. روح [Google Cloud Console](https://console.cloud.google.com)
2. APIs & Services → Credentials → Create OAuth 2.0 Client
3. Authorized origins: `http://localhost:3000`
4. انسخ Client ID في `appsettings.json` و `.env`

### Stripe
1. سجّل على [stripe.com](https://stripe.com)
2. Dashboard → Developers → API Keys
3. انسخ Publishable Key و Secret Key

---

## 🛡️ الأمان

- **JWT** مع مدة صلاحية قصيرة + Refresh Token
- **BCrypt** بـ workFactor 12 لتشفير كلمات المرور
- **Rate Limiting** على Login (5/15 دقيقة)، Register (3/ساعة)، Orders (10/5 دقائق)
- **Security Headers**: X-Frame-Options, CSP, XSS-Protection
- **Input Validation** على جميع الـ DTOs
- **SQL Injection** محمي عبر EF Core Parameterized Queries
- **CORS** محدود بـ AllowedOrigins فقط
- **File Upload** مقيد بالنوع والحجم (5MB, jpg/png/webp)
- **Admin Routes** محمية بـ AdminOnly Policy

---

## 💳 الدفع

| الطريقة | التفعيل |
|---------|---------|
| Stripe (كارت) | أضف Stripe Keys في appsettings + .env |
| InstaPay | غيّر رقم الهاتف في CheckoutPage.jsx |
| كاش عند الاستلام | يعمل تلقائياً |

---

## 📦 API Endpoints الرئيسية

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/google
POST   /api/auth/refresh

GET    /api/products?categorySlug=&search=&sortBy=&page=
GET    /api/products/{slug}
GET    /api/products/categories
POST   /api/products          [Admin]
PUT    /api/products/{id}     [Admin]
DELETE /api/products/{id}     [Admin]

POST   /api/reviews/{productId}     [Auth]
PUT    /api/reviews/{id}/approve    [Admin]

POST   /api/orders
GET    /api/orders/{orderNumber}
GET    /api/orders                  [Admin]
PUT    /api/orders/{id}/status      [Admin]
DELETE /api/orders/{id}             [Admin]
POST   /api/orders/confirm-payment

POST   /api/upload/product-image    [Admin]
POST   /api/contact
GET    /api/contact                 [Admin]
GET    /api/admin/stats             [Admin]
GET    /api/admin/users             [Admin]
```

---

## 🌐 SEO

كل صفحة تحتوي على:
- `<title>` محسّن
- `<meta name="description">`
- `<meta name="keywords">` بكلمات مفتاحية عربية وإنجليزية
- `<meta property="og:*">` لمشاركة السوشيال ميديا
- `<link rel="canonical">`
- Schema.org Markup للمنتجات (يمكن إضافته)

---

## 📞 التواصل

- واتساب: **01000000000** (غيّره في Footer.jsx و ContactPage.jsx)
- إيميل: **info@zadhome.eg** (غيّره في Footer.jsx)
- الموقع: **zadhome.eg**

---

*زاد هوم — Zad Home © 2025*
