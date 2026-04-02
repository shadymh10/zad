-- =============================================
-- ZAD HOME - Complete MySQL Database Schema
-- =============================================

CREATE DATABASE IF NOT EXISTS zadhome CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE zadhome;

-- USERS
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(500),
    google_id VARCHAR(200),
    role ENUM('customer','admin') DEFAULT 'customer',
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    email_verified TINYINT(1) DEFAULT 0,
    refresh_token VARCHAR(500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_google (google_id)
);

-- CATEGORIES
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    icon VARCHAR(10),
    image_url VARCHAR(500),
    description TEXT,
    is_active TINYINT(1) DEFAULT 1,
    sort_order INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- PRODUCTS
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(300) NOT NULL,
    name_en VARCHAR(300) NOT NULL,
    slug VARCHAR(300) NOT NULL UNIQUE,
    description_ar TEXT,
    description_en TEXT,
    category_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    old_price DECIMAL(10,2),
    stock INT DEFAULT 0,
    sku VARCHAR(100) UNIQUE,
    badge ENUM('new','sale','hot','') DEFAULT '',
    is_active TINYINT(1) DEFAULT 1,
    is_featured TINYINT(1) DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0,
    reviews_count INT DEFAULT 0,
    material VARCHAR(200),
    dimensions VARCHAR(200),
    color VARCHAR(100),
    weight DECIMAL(6,2),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_category (category_id),
    INDEX idx_slug (slug),
    INDEX idx_featured (is_featured),
    FULLTEXT idx_search (name_ar, name_en, description_ar, description_en)
);

-- PRODUCT IMAGES
CREATE TABLE product_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_primary TINYINT(1) DEFAULT 0,
    sort_order INT DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product (product_id)
);

-- REVIEWS
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    is_approved TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_review (product_id, user_id),
    INDEX idx_product (product_id),
    INDEX idx_approved (is_approved)
);

-- ORDERS
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(20) NOT NULL UNIQUE,
    user_id INT,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(200) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    governorate VARCHAR(100) NOT NULL,
    notes TEXT,
    subtotal DECIMAL(10,2) NOT NULL,
    shipping DECIMAL(10,2) DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    payment_method ENUM('card','instapay','cod') NOT NULL,
    payment_status ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    payment_intent_id VARCHAR(300),
    order_status ENUM('pending','confirmed','processing','shipped','delivered','cancelled') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_order_number (order_number),
    INDEX idx_status (order_status)
);

-- ORDER ITEMS
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(300) NOT NULL,
    product_image VARCHAR(500),
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order (order_id)
);

-- WISHLIST
CREATE TABLE wishlist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_wish (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- CONTACT MESSAGES
CREATE TABLE contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(200) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(300),
    message TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- SEED DATA
-- =============================================

-- Admin user (password: Admin@123)
INSERT INTO users (full_name, email, password_hash, role, email_verified) VALUES
('مدير زاد هوم', 'admin@zadhome.eg', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMUMMqU41LHo0MNmHKrPd2Cm3i', 'admin', 1);

-- Categories
INSERT INTO categories (name_ar, name_en, slug, icon, sort_order) VALUES
('غرفة المعيشة', 'Living Room', 'living-room', '🛋️', 1),
('غرفة النوم', 'Bedroom', 'bedroom', '🛏️', 2),
('غرفة أطفال', 'Kids Room', 'kids-room', '🧸', 3),
('المطبخ والسفرة', 'Kitchen & Dining', 'kitchen-dining', '🍽️', 4),
('الركن والكنب', 'Sofas & Corners', 'sofas-corners', '🪑', 5),
('المكتب والدراسة', 'Office & Study', 'office-study', '📚', 6),
('الحمام', 'Bathroom', 'bathroom', '🚿', 7),
('الديكور والإكسسوارات', 'Decor & Accessories', 'decor', '🪴', 8);

-- Sample Products
INSERT INTO products (name_ar, name_en, slug, description_ar, description_en, category_id, price, old_price, stock, sku, badge, is_featured, rating, reviews_count, material, dimensions, color) VALUES
('ركنة مودرن كلاسيك 7 قطع', 'Modern Classic Corner Sofa 7pcs', 'corner-sofa-modern-7pcs', 'ركنة فاخرة مصنوعة من خشب الزان الطبيعي مع وبر عالي الجودة', 'Luxury corner sofa made from natural beech wood with high quality fabric', 5, 32000, 40000, 15, 'SKU-001', 'sale', 1, 4.8, 124, 'خشب زان + وبر', '320x220x90 سم', 'بيج'),
('سرير كينج مودرن بدولاب', 'Modern King Bed with Wardrobe', 'king-bed-wardrobe-modern', 'طقم غرفة نوم كاملة بتصميم مودرن عصري', 'Complete bedroom set with modern design', 2, 18500, 22000, 8, 'SKU-002', 'sale', 1, 4.9, 89, 'MDF + خشب طبيعي', '200x180x55 سم', 'أبيض كريمي'),
('غرفة أطفال مودرن كاملة', 'Complete Modern Kids Room', 'kids-room-complete-modern', 'غرفة أطفال متكاملة بألوان زاهية ومريحة وآمنة للأطفال', 'Complete kids room with vibrant safe colors', 3, 14000, 17000, 5, 'SKU-003', 'new', 1, 4.7, 56, 'خشب MDF آمن', '190x90x180 سم', 'ألوان متعددة'),
('طاولة طعام مع 6 كراسي', '6-Seater Dining Table Set', 'dining-table-6-chairs', 'طاولة طعام فاخرة من خشب البلوط الطبيعي مع 6 كراسي مبطنة', 'Luxury oak dining table with 6 upholstered chairs', 4, 12500, NULL, 12, 'SKU-004', 'hot', 1, 4.6, 78, 'خشب بلوط طبيعي', '200x100x76 سم', 'بني طبيعي'),
('كنبة L شكل مودرن', 'L-Shape Modern Sofa', 'l-shape-sofa-modern', 'كنبة على شكل L بتصميم مودرن وقماش عالي الجودة', 'L-shape sofa with modern design and premium fabric', 1, 8900, 11000, 20, 'SKU-005', 'sale', 1, 4.5, 201, 'إطار خشبي + قماش', '280x200x85 سم', 'رمادي فاتح'),
('مكتبة مودرن مع مكتب', 'Modern Bookshelf with Desk', 'modern-bookshelf-desk', 'مكتبة ومكتب دراسة مدمج بتصميم عصري', 'Integrated bookshelf and study desk with modern design', 6, 6200, NULL, 25, 'SKU-006', 'new', 0, 4.7, 43, 'MDF + زجاج', '180x60x200 سم', 'أبيض وذهبي'),
('طقم كنب كلاسيك 5 قطع', 'Classic Sofa Set 5pcs', 'classic-sofa-set-5pcs', 'طقم كنب كلاسيك فاخر مطعم بالنحاس', 'Luxury classic sofa set with brass inlay', 1, 24000, 30000, 6, 'SKU-007', 'sale', 1, 4.9, 167, 'خشب هوندرياس + جلد', '210x85x95 سم', 'بيج ذهبي'),
('سرير أطفال بشرائح', 'Kids Bunk Bed', 'kids-bunk-bed', 'سرير أطفال طابقين مع درج تخزين آمن', 'Safe bunk bed with storage drawer', 3, 7500, 9000, 10, 'SKU-008', 'hot', 0, 4.8, 312, 'خشب صنوبر', '200x90x160 سم', 'أبيض'),
('طاولة قهوة مرمر وذهب', 'Marble & Gold Coffee Table', 'marble-gold-coffee-table', 'طاولة قهوة فاخرة بسطح مرمر حقيقي وقوائم ذهبية', 'Luxury coffee table with real marble top and gold legs', 1, 4800, 6000, 30, 'SKU-009', 'new', 1, 4.8, 88, 'مرمر طبيعي + ستيل ذهبي', '120x60x45 سم', 'أبيض مرمر'),
('دولاب ملابس 6 أبواب', '6-Door Wardrobe', '6-door-wardrobe', 'دولاب ملابس كبير بمرايا وإضاءة داخلية', 'Large wardrobe with mirrors and interior lighting', 2, 11000, 14000, 7, 'SKU-010', 'sale', 1, 4.6, 55, 'MDF مصنّع', '240x60x220 سم', 'أبيض لامع');

-- Product images placeholders
INSERT INTO product_images (product_id, image_url, is_primary) VALUES
(1, '/uploads/products/sku-001-1.jpg', 1),
(2, '/uploads/products/sku-002-1.jpg', 1),
(3, '/uploads/products/sku-003-1.jpg', 1),
(4, '/uploads/products/sku-004-1.jpg', 1),
(5, '/uploads/products/sku-005-1.jpg', 1),
(6, '/uploads/products/sku-006-1.jpg', 1),
(7, '/uploads/products/sku-007-1.jpg', 1),
(8, '/uploads/products/sku-008-1.jpg', 1),
(9, '/uploads/products/sku-009-1.jpg', 1),
(10, '/uploads/products/sku-010-1.jpg', 1);
