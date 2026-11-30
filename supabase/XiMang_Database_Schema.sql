-- CSDL gia xi mang tong hop tu 6 file Excel do nguoi dung cung cap
-- Chi coi ngay co trong tep khi khong co mau thuan; ngay mau/can doi chieu luu o notes.

PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS sources (
    source_id TEXT PRIMARY KEY,
    source_filename TEXT NOT NULL,
    worksheet_name TEXT NOT NULL,
    document_number TEXT,
    document_date TEXT,
    effective_start TEXT,
    reference_date_note TEXT,
    data_status TEXT NOT NULL,
    jurisdiction TEXT,
    source_notes TEXT
);
CREATE TABLE IF NOT EXISTS products (
    product_id TEXT PRIMARY KEY,
    brand TEXT NOT NULL,
    product_name TEXT NOT NULL,
    grade TEXT,
    packaging TEXT,
    bag_weight_kg INTEGER,
    manufacturer TEXT,
    standard TEXT,
    UNIQUE(product_id)
);
CREATE TABLE IF NOT EXISTS cement_prices (
    price_id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(product_id),
    source_id TEXT NOT NULL REFERENCES sources(source_id),
    source_row INTEGER NOT NULL,
    source_unit_raw TEXT,
    technical_standard_raw TEXT,
    price_unit TEXT NOT NULL CHECK (price_unit IN ('bao','tấn','khác')),
    price_ex_vat_vnd REAL NOT NULL CHECK (price_ex_vat_vnd > 0),
    price_incl_vat_vnd REAL,
    price_per_ton_ex_vat_vnd REAL,
    price_per_bag_50kg_ex_vat_vnd REAL,
    reference_previous_ex_vat_vnd REAL,
    source_change_pct REAL,
    shipping_included TEXT,
    delivery_area TEXT,
    commercial_terms TEXT,
    shipping_terms TEXT,
    origin_raw TEXT,
    note_raw TEXT,
    effective_date TEXT,
    document_date TEXT,
    source_status TEXT,
    data_quality_notes TEXT,
    UNIQUE(source_id, source_row)
);
CREATE INDEX IF NOT EXISTS idx_prices_product_date ON cement_prices (product_id, effective_date);
CREATE INDEX IF NOT EXISTS idx_prices_source ON cement_prices (source_id);
CREATE INDEX IF NOT EXISTS idx_products_brand_grade ON products (brand, grade);
CREATE VIEW IF NOT EXISTS v_cement_price_database AS
SELECT p.price_id, pr.brand, pr.product_name, pr.grade, pr.packaging,
       pr.bag_weight_kg, p.price_unit, p.price_ex_vat_vnd, p.price_incl_vat_vnd,
       p.price_per_ton_ex_vat_vnd, p.price_per_bag_50kg_ex_vat_vnd,
       p.shipping_included, p.delivery_area, p.effective_date, p.document_date,
       s.source_filename, s.worksheet_name, p.source_row, p.source_status, p.data_quality_notes
FROM cement_prices p
JOIN products pr ON pr.product_id = p.product_id
JOIN sources s ON s.source_id = p.source_id;
CREATE VIEW IF NOT EXISTS v_bag_50kg_price_comparison AS
SELECT p.price_id, pr.brand, pr.product_name, pr.grade,
       p.price_per_bag_50kg_ex_vat_vnd, p.shipping_included,
       p.delivery_area, p.effective_date, p.source_status
FROM cement_prices p JOIN products pr ON p.product_id = pr.product_id
WHERE pr.packaging = 'Bao' AND pr.bag_weight_kg = 50
  AND p.price_per_bag_50kg_ex_vat_vnd IS NOT NULL;
