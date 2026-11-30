-- NHÀ MÌNH | Gạch không nung | PostgreSQL / Supabase
-- Supplier declarations, not verified current prices. No VAT inferred.
BEGIN;
CREATE TABLE IF NOT EXISTS public.unburnt_brick_sources (
 source_id uuid PRIMARY KEY, source_filename text NOT NULL, file_sha256 text NOT NULL UNIQUE,
 source_sheet text NOT NULL, source_period text, document_number text, document_date date,
 effective_start date, effective_end date, data_status text NOT NULL, notes text
);
CREATE TABLE IF NOT EXISTS public.unburnt_brick_products (
 product_id uuid PRIMARY KEY, brand text NOT NULL, product_name text NOT NULL,
 source_category text, product_family text NOT NULL, application text NOT NULL,
 specification text, technical_standard text, manufacturer text, origin text,
 unit text NOT NULL, source_unit text, grade text, dimension_1_mm integer,
 dimension_2_mm integer, dimension_3_mm integer
);
CREATE TABLE IF NOT EXISTS public.unburnt_brick_prices (
 price_id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES public.unburnt_brick_products(product_id),
 source_id uuid NOT NULL REFERENCES public.unburnt_brick_sources(source_id),
 price_ex_vat_vnd numeric(18,2) NOT NULL CHECK (price_ex_vat_vnd >= 0), price_inc_vat_vnd numeric(18,2),
 province text, district text, effective_date date, effective_end date, commercial_terms text,
 transport text, transport_included boolean, change_percent numeric, source_row integer NOT NULL, notes text,
 UNIQUE(source_id, source_row)
);
INSERT INTO public.unburnt_brick_sources (source_id, source_filename, file_sha256, source_sheet, source_period, document_number, document_date, effective_start, effective_end, data_status, notes) VALUES
('61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 'thông tin chung HCM 737 - Quy 1&2.2026.xlsx', '1324d90229fdd981d7177edff4224dabf9c60e24709250bc816922afd69b154c', 'GLVXD Q1.2026', 'Quý I&2/2026', NULL, NULL, NULL, NULL, 'supplier_declared_unverified', 'Tiêu đề bảng ghi quý I&2/2026; sheet Thông tin chung lại ghi công bố tháng 05/2024; không xác định ngày hiệu lực.'),
('21288077-d220-51c0-b242-8a32b4155171', 'BANG GIA VẬT LIỆU CTY MC 12.3 2026 (MẪU VII.2).xlsx', '7546a0225f7e68a6970b1eca856b96bbd59529027aa2cced655af5112375be10', 'GVLCB', NULL, NULL, NULL, NULL, NULL, 'supplier_declared_unverified', 'Tên file ghi 12.3 2026; sheet thông tin chung còn mẫu, không xác định ngày hiệu lực.'),
('d0e096e2-aa9c-537c-8928-7aa21040f2d3', 'Mẫu bảng giá TT 14-2023-BXD-Đính kèm CV gửi DN - Q1.2026.xlsx', 'e2c75a337dee6261140239382dfd9946ef84f81d2ae1f4f8f8cd1be12c693091', 'Sheet1', 'Q1.2026', 'Q1.2026/CBG-SXD', '2026-01-02', '2026-01-01', '2026-03-31', 'supplier_declared_unverified', 'Công văn ngày 02/01/2026; hiệu lực ghi tại dòng 48.')
ON CONFLICT DO NOTHING;
INSERT INTO public.unburnt_brick_products (product_id, brand, product_name, source_category, product_family, application, specification, technical_standard, manufacturer, origin, unit, source_unit, grade, dimension_1_mm, dimension_2_mm, dimension_3_mm) VALUES
('8a1dbf16-08c1-53f4-8923-ed1ce783ecaa', 'Lê Hùng', 'Gạch bê tông tự chèn  - Ba cạnh', 'Gạch ốp lát', 'Gạch tự chèn', 'paving', '250x215x60mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 250, 215, 60),
('6c4fb11c-2b1b-5048-8f82-8620bfa160f6', 'Lê Hùng', 'Gạch bê tông tự chèn - Con sâu', 'Gạch ốp lát', 'Gạch tự chèn', 'paving', '225x115x60mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 225, 115, 60),
('0ef28b1c-f51e-575e-b23b-f560c47b1fcc', 'Lê Hùng', 'Gạch bê tông tự chèn - chữ I', 'Gạch ốp lát', 'Gạch tự chèn', 'paving', '200x164x60mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 200, 164, 60),
('1e5c99ce-9852-5864-aa5f-4bbd75421e62', 'Lê Hùng', 'Gạch bê tông tự chèn - Trồng cỏ 8 lỗ -bóng', 'Gạch ốp lát', 'Gạch trồng cỏ', 'paving', '400x270x80mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 400, 270, 80),
('9aa228c1-b29d-53cc-90b0-646ecf2d6173', 'Lê Hùng', 'Gạch bê tông tự chèn - Trồng cỏ 8 lỗ -nhám', 'Gạch ốp lát', 'Gạch trồng cỏ', 'paving', '400x270x80mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 400, 270, 80),
('c7905c08-4416-5416-b40f-40dc0f670a97', 'Lê Hùng', 'Gạch bê tông tự chèn -Trồng cỏ 2 lỗ - bóng', 'Gạch ốp lát', 'Gạch trồng cỏ', 'paving', '390x190x80mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 390, 190, 80),
('7b05e453-31a6-5801-b24f-55e83cd93f78', 'Lê Hùng', 'Gạch bê tông tự chèn - Trồng cỏ 2 lỗ - nhám', 'Gạch ốp lát', 'Gạch trồng cỏ', 'paving', '390x190x80mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 390, 190, 80),
('6f50f565-e385-5eef-aa7a-ab26069aa2d5', 'Lê Hùng', 'Gạch bê tông tự chèn - Taluy (Lục lăng)', 'Gạch ốp lát', 'Gạch tự chèn', 'paving', '200x60mm', 'QCVN 16:2023/BXD
 số 3410338940', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 200, 60, NULL),
('35246086-1352-52eb-898d-684afdf20465', 'Lê Hùng', 'Gạch bê tông tự chèn - Con sâu - M400', 'Gạch ốp lát', 'Gạch tự chèn', 'paving', '225x115x100mm', 'QCVN 16:2023/BXD
số 3411160245', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', '400', 225, 115, 100),
('9f3de242-d099-5137-bcb2-10542b1f18b9', 'Lê Hùng', 'Gạch bê tông tự chèn - chữ I - M400', 'Gạch ốp lát', 'Gạch tự chèn', 'paving', '200x164x100mm', 'QCVN 16:2023/BXD
số 3411160245', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', '400', 200, 164, 100),
('be6eec3b-3a54-526e-b22b-baad8c92d4e0', 'Lê Hùng', 'Gạch bê tông tự chèn - chữ Nhật - M400', 'Gạch ốp lát', 'Gạch tự chèn', 'paving', '200x100x100mm', 'QCVN 16:2023/BXD
số 3411160245', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', '400', 200, 100, 100),
('5d30c3b3-3b4a-5ea9-8ec3-a3ddc2c5781c', 'Lê Hùng', 'Gạch bê tông tự chèn - Trồng cỏ bông mai M200', 'Gạch ốp lát', 'Gạch trồng cỏ', 'paving', '193x193x80mm', 'QCVN 16:2023/BXD
số 3411160245', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', '200', 193, 193, 80),
('239cbe0f-dbbf-5f70-a330-4377bf511065', 'Lê Hùng', 'Gạch Terrazo (30x30mm)', 'Gạch ốp lát', 'Terrazzo', 'paving', '300x300x30mm', 'TCVN 7744:2013 
số 3610338840', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 300, 300, 30),
('605f0493-a7c4-58e0-8c08-d33e7a47c122', 'Lê Hùng', 'Gạch Terrazo (Rung 40x40mm)', 'Gạch ốp lát', 'Terrazzo', 'paving', '400x400x30mm', 'TCVN 7744:2013 
số 3610338840', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 400, 400, 30),
('f919e4e1-6521-5b0c-9863-ae3a33277ae0', 'Lê Hùng', 'Gạch Terrazo (40x40mm)', 'Gạch ốp lát', 'Terrazzo', 'paving', '400x400x30mm', 'TCVN 7744:2013 
số 3610338840', 'CÔNG TY CỔ PHẦN TƯ VẤN THIẾT KẾ – XÂY DỰNG LÊ HÙNG', 'Việt Nam', 'm2', 'M2', NULL, 400, 400, 30),
('4e595776-86a4-5232-a334-ca17b22ed072', 'Long Nguyên', 'Gạch bê tông rỗng 4 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch rỗng', 'masonry', 'Kích thước 180x80x80 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 180, 80, 80),
('3f2d05dc-2264-5e28-a184-e2e7c63b90a7', 'Long Nguyên', 'Gạch demi bê tông rỗng 4 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch rỗng', 'masonry', 'Kích thước 90x80x80 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 90, 80, 80),
('36b5884f-1c0e-5a8d-a85b-10d95afe819d', 'Long Nguyên', 'Gạch bê tông đặc (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch đặc', 'masonry', 'Kích thước 180x80x40 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 180, 80, 40),
('9619f384-4c80-56f6-8362-1823c69e556b', 'Long Nguyên', 'Gạch bê tông Block 2 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 390x190x90 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 390, 190, 90),
('3d06d7b1-5e93-51d7-9fb9-920441b9f3f9', 'Long Nguyên', 'Gạch bê tông demi Block 2 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 195x190x90 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 195, 190, 90),
('d2d78069-fab1-5ef5-83c4-a2907e5e572e', 'Long Nguyên', 'Gạch bê tông Block 4 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 390x190x190 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 390, 190, 190),
('106dc5c4-459a-5ffd-a2fe-5c829cf626c1', 'Long Nguyên', 'Gạch bê tông demi Block 4 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 195x190x190 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 195, 190, 190),
('4216a99c-2125-5614-8a0e-bcea61e2bd56', 'Long Nguyên', 'Gạch bê tông Block 3 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 400x200x100 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 400, 200, 100),
('9da882da-e2ba-5edd-976a-f01c4c7d19bf', 'Long Nguyên', 'Gạch bê tông Block 4 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 400x200x150 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 400, 200, 150),
('b37d9f14-7231-5f9e-9b8f-0d537932f521', 'Long Nguyên', 'Gạch bê tông Block 6 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 390x150x80 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 390, 150, 80),
('35a1c469-9db2-5ce3-a61a-52c3ba2f1b11', 'Long Nguyên', 'Gạch bê tông Block 8 lỗ (gạch xây có trát), mác M7,5', 'Gạch bê tông', 'Gạch block', 'masonry', 'Kích thước 390x180x150 (mm)', 'TCVN 6477:2016', 'Nhà máy gạch ngói Long Nguyên - Thửa đất số 1772, Tờ bản đồ số 77, Kp. Bưng Thuốc, P. Long Nguyên, Tp. Hồ Chí Minh.', 'Việt Nam', 'viên', 'đồng/
viên', '7.5', 390, 180, 150),
('ed70453b-7627-5b81-9e2f-ea270600e4af', 'Đại Dũng', 'Gạch ống 4 lỗ SUNKO, 180x80x80 mm - M7,5', 'Gạch xây', 'Gạch rỗng', 'masonry', '180x80x80 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 180, 80, 80),
('03791776-2134-53fe-a19e-8a8e73fef5dd', 'Đại Dũng', 'Gạch ống 4 lỗ SUNKO, 190x80x80 mm - M7,5', 'Gạch xây', 'Gạch rỗng', 'masonry', '190x80x80 mm ', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 190, 80, 80),
('c96332fc-ef24-5841-8928-02f4a5757b13', 'Đại Dũng', 'Gạch đinh SUNKO, 
180x80x40 mm - M10,0', 'Gạch xây', 'Gạch đặc', 'masonry', '180x80x40 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 180, 80, 40),
('8e659071-c91c-5e45-b801-6b84d808a5aa', 'Đại Dũng', 'Gạch đinh SUNKO, 
190x80x40 mm - M10,0', 'Gạch xây', 'Gạch đặc', 'masonry', '190x80x40 mm ', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 190, 80, 40),
('ae641dd6-b54a-50d7-bfe8-d5c2dc9d087e', 'Đại Dũng', 'Gạch đặc SUNKO-5S2010, 200x100x50 mm - M10,0', 'Gạch xây', 'Gạch đặc', 'masonry', '200x100x50 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 200, 100, 50),
('43c4b2ff-a91a-5abc-850c-f71338ea0000', 'Đại Dũng', 'Gạch block ngang 200,  400x200x200 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '400x200x200 mm ', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 400, 200, 200),
('9a9e0f84-d54a-5360-b80a-85b944a7afc9', 'Đại Dũng', 'Gạch block ngang 150,  400x150x200 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '400x150x200 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 400, 150, 200),
('c859564a-2004-5811-b088-d41570340ece', 'Đại Dũng', 'Gạch block ngang 100,  400x100x200 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '400x100x200 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 400, 100, 200),
('fc76d7c1-4825-58ee-941f-6c577478f521', 'Đại Dũng', 'Gạch block ngang 190,  390x190x190 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x190x190 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 190, 190),
('fb53aecb-92f8-5c64-b5f6-34c2f3eaebc7', 'Đại Dũng', 'Gạch block ngang 90,  390x90x190 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x90x190 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 90, 190),
('a5d63d3a-3346-5059-9267-8072b70b14c6', 'Đại Dũng', 'Gạch block ngang 180,  390x180x150 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x180x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 180, 150),
('cc3fc97a-6b8f-5bb1-b6ad-59b6d71669e5', 'Đại Dũng', 'Gạch Demi block ngang 180, đặc, 195x180x150 mm - M10,0', 'Gạch xây', 'Gạch block', 'masonry', '195x180x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 195, 180, 150),
('ecca1e45-48c7-527f-97a0-177802196283', 'Đại Dũng', 'Gạch block demi bổ trụ ngang 180, 390x180x150 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x180x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 180, 150),
('1148f5e8-debc-5cdd-bae5-c5ef75789e1d', 'Đại Dũng', 'Gạch block ngang 80, 390x80x150 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x80x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 80, 150),
('ef53d999-d0f0-5f36-8ea2-90c9cffbc408', 'Đại Dũng', 'Gạch block ngang 80, đặc,  390x80x150 mm - M10,0', 'Gạch xây', 'Gạch block', 'masonry', '390x80x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 390, 80, 150),
('20dcb845-03a2-5ff5-83be-230130f08b15', 'Đại Dũng', 'Gạch block ngang 250, 390x250x150 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x250x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 250, 150),
('201e3ceb-a3c8-59ed-b146-1b6f19961394', 'Đại Dũng', 'Gạch block ngang 190,  390x190x150 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x190x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 190, 150),
('adca1f7d-c72d-502e-9cb5-278029509bd2', 'Đại Dũng', 'Gạch block ngang 120,  390x120x150 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x120x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 120, 150),
('8ac164be-7cb8-5e39-974b-cc80902e4a87', 'Đại Dũng', 'Gạch block ngang 90,  390x90x150 mm - M7,5', 'Gạch xây', 'Gạch block', 'masonry', '390x90x150 mm ', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '7.5', 390, 90, 150),
('90ea36e8-0887-5298-9cb8-9e93a37398e7', 'Đại Dũng', 'Gạch block ngang 90, đặc,  390x90x150 mm - M10,0', 'Gạch xây', 'Gạch block', 'masonry', '390x90x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 390, 90, 150),
('6cbac5b5-db6a-5bfe-818e-13314e68f79f', 'Đại Dũng', 'Gạch block ngang 100, đặc , 390x100x180 mm - M10,0', 'Gạch xây', 'Gạch block', 'masonry', '390x100x180 mm ', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 390, 100, 180),
('39468790-3565-5c7a-8bf2-f6f5cb0938d7', 'Đại Dũng', 'Gạch block ngang 190, 390x190x190 mm - M15,0', 'Gạch xây', 'Gạch block', 'masonry', '390x190x190 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '15.0', 390, 190, 190),
('37111e71-7ff9-5db0-ac20-ee432dd54011', 'Đại Dũng', 'Gạch block ngang 90,  390x90x190 mm - M15,0', 'Gạch xây', 'Gạch block', 'masonry', '390x90x190 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '15.0', 390, 90, 190),
('37783ef5-956b-5c52-8663-4bce1ed8cc2d', 'Đại Dũng', 'Gạch block ngang 140, 390x140x150 mm - M10,0', 'Gạch xây', 'Gạch block', 'masonry', '390x140x150 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 390, 140, 150),
('bdbe65de-e55e-5015-a143-c43c3d2937c4', 'Đại Dũng', 'Gạch đặc SUNKO-6S2009, 200x95x60 mm - M10,0', 'Gạch xây', 'Gạch đặc', 'masonry', '200x95x60 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '10.0', 200, 95, 60),
('891cd221-ed78-5637-8aee-e751476cba25', 'Đại Dũng', 'Gạch tự chèn chữ nhật 80, 200x100x80 mm - M45,0', 'Gạch xây', 'Gạch tự chèn', 'paving', '200x100x80 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '45.0', 200, 100, 80),
('893576d9-939b-5278-bc23-13e50a0049aa', 'Đại Dũng', 'Gạch tự chèn chữ nhật 80, 200x100x80 mm - M60,0', 'Gạch xây', 'Gạch tự chèn', 'paving', '200x100x80 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '60.0', 200, 100, 80),
('7ae5039b-6918-573b-befb-2bd1b641ac92', 'Đại Dũng', 'Gạch bông gió (trồng cỏ), 390x260x80 mm - M20,0', 'Gạch xây', 'Gạch trồng cỏ', 'paving', '390x260x80 mm', 'QCVN 16:2023/ BXD
TCVN 6477:2016', 'Nhà máy gạch Đại Dũng', 'Việt Nam', 'viên', 'viên', '20.0', 390, 260, 80)
ON CONFLICT DO NOTHING;
INSERT INTO public.unburnt_brick_prices (price_id, product_id, source_id, price_ex_vat_vnd, price_inc_vat_vnd, province, district, effective_date, effective_end, commercial_terms, transport, transport_included, change_percent, source_row, notes) VALUES
('c94823c4-9548-50e6-804b-8fe0d838e4fc', '8a1dbf16-08c1-53f4-8923-ed1ce783ecaa', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 221549.04, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 7, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('3122bfd9-0f8e-5185-9b65-a74ced0310d8', '6c4fb11c-2b1b-5048-8f82-8620bfa160f6', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 241084.20, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 8, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('77630e80-568a-57d3-9c0a-a2c41f412a46', '0ef28b1c-f51e-575e-b23b-f560c47b1fcc', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 247972.32, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 9, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('eb807545-ccd1-52ee-8278-ba632e5f277b', '1e5c99ce-9852-5864-aa5f-4bbd75421e62', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 333811.52, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 10, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('3dea88f4-f0c4-5c45-ad1a-e3e711a0ba34', '9aa228c1-b29d-53cc-90b0-646ecf2d6173', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 269077.76, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 11, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('c69936eb-7176-58be-b3ca-b710bc6df6ab', 'c7905c08-4416-5416-b40f-40dc0f670a97', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 292900.65, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 12, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('0d9b30ac-db0a-52b4-8cfd-4b9498dbea00', '7b05e453-31a6-5801-b24f-55e83cd93f78', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 245595.26, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 13, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('20769c83-e61d-5520-a788-253b5af96501', '6f50f565-e385-5eef-aa7a-ab26069aa2d5', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 548657.55, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 14, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('a6444b44-b551-56b0-aa24-fe6d92f48696', '35246086-1352-52eb-898d-684afdf20465', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 289000.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 15, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('111835c4-b2a9-5777-b0a4-d138693b336f', '9f3de242-d099-5137-bcb2-10542b1f18b9', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 281000.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 16, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('a7ab5763-7869-59ab-abe8-0bb1a6097627', 'be6eec3b-3a54-526e-b22b-baad8c92d4e0', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 278000.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 17, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('a8a6be8e-a250-5376-a54a-4e1a3a8ebaa7', '5d30c3b3-3b4a-5ea9-8ec3-a3ddc2c5781c', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 224000.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 18, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('7bc5c810-b27d-5ed4-9ba2-3e455dbe899d', '239cbe0f-dbbf-5f70-a330-4377bf511065', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 150811.50, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 19, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('2a1b8f65-a6fc-5095-9fe3-420783408461', '605f0493-a7c4-58e0-8c08-d33e7a47c122', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 201958.40, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 20, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('9bfef1c9-e6ce-5024-bcbf-d7810053b6e9', 'f919e4e1-6521-5b0c-9863-ae3a33277ae0', '61c996eb-c7d3-5837-b2ea-4f0f12cdcdd2', 144333.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, '- Giá bán trên chưa bao gồm thuế giá trị gia tăng.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ phần Tư vấn Thiết kế – Xây dựng LÊ HÙNG cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', '- Giá bán trên  chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.', false, NULL, 21, '4A160 Đường Thanh Niên, Xã Tân Vĩnh Lộc ,TP.HCM'),
('d5abfc62-4fc2-5709-a8f3-d05e0be31a01', '4e595776-86a4-5232-a334-ca17b22ed072', '21288077-d220-51c0-b242-8a32b4155171', 1060.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 7, NULL),
('dee6376d-e6da-5c7f-8a8b-5b9231037d49', '3f2d05dc-2264-5e28-a184-e2e7c63b90a7', '21288077-d220-51c0-b242-8a32b4155171', 653.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 8, NULL),
('555c251f-8bd0-5452-b3ce-951b4a971011', '36b5884f-1c0e-5a8d-a85b-10d95afe819d', '21288077-d220-51c0-b242-8a32b4155171', 889.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 9, NULL),
('092929e3-d30c-586f-a28a-e45f1fab244a', '9619f384-4c80-56f6-8362-1823c69e556b', '21288077-d220-51c0-b242-8a32b4155171', 4676.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 10, NULL),
('b12ed329-d3b8-5288-b110-82e38aba96ab', '3d06d7b1-5e93-51d7-9fb9-920441b9f3f9', '21288077-d220-51c0-b242-8a32b4155171', 2917.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 11, NULL),
('0c6b0835-294f-5e91-b6b1-6c6ab40bceb1', 'd2d78069-fab1-5ef5-83c4-a2907e5e572e', '21288077-d220-51c0-b242-8a32b4155171', 8657.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 12, NULL),
('18af05c1-c92e-55d2-a208-42ffdebfdf9c', '106dc5c4-459a-5ffd-a2fe-5c829cf626c1', '21288077-d220-51c0-b242-8a32b4155171', 5556.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 13, NULL),
('efadda32-119e-55b3-bec8-3db6936a87d6', '4216a99c-2125-5614-8a0e-bcea61e2bd56', '21288077-d220-51c0-b242-8a32b4155171', 5370.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 14, NULL),
('7a8be433-fe52-5f62-b101-e60cc093afd5', '9da882da-e2ba-5edd-976a-f01c4c7d19bf', '21288077-d220-51c0-b242-8a32b4155171', 7778.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 15, NULL),
('e0fa34d3-129f-5239-9f0d-67cb41cb117d', 'b37d9f14-7231-5f9e-9b8f-0d537932f521', '21288077-d220-51c0-b242-8a32b4155171', 4676.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 16, NULL),
('57dd2f97-4ced-5816-b275-144e06a20ecc', '35a1c469-9db2-5ce3-a61a-52c3ba2f1b11', '21288077-d220-51c0-b242-8a32b4155171', 7778.00, NULL, 'TP. Hồ Chí Minh', NULL, NULL, NULL, 'Giá xuất bán tại Nhà máy, miễn phí bốc xếp đầu lên', 'Giao hàng trên phương tiện vận chuyển của khách hàng', false, NULL, 17, NULL),
('852bc61b-f99b-51f8-b97e-7180da30ceff', 'ed70453b-7627-5b81-9e2f-ea270600e4af', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 1825.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 13, NULL),
('67dd1236-9689-5603-84c9-c58fdc1da9a4', '03791776-2134-53fe-a19e-8a8e73fef5dd', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 1857.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 14, NULL),
('8c5fdb20-c3fc-51f7-a56a-9c7936de3f04', 'c96332fc-ef24-5841-8928-02f4a5757b13', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 1554.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 15, NULL),
('013f0ecf-f00f-53e7-bce1-f32014a54752', '8e659071-c91c-5e45-b801-6b84d808a5aa', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 1603.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 16, NULL),
('0cab9de9-4b85-5680-b0a4-77485c3cf8d4', 'ae641dd6-b54a-50d7-bfe8-d5c2dc9d087e', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 1594.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 17, NULL),
('de58930b-dbbf-5318-9c35-22553d374d6d', '43c4b2ff-a91a-5abc-850c-f71338ea0000', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 13381.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 18, NULL),
('147b8607-75c4-5ea1-8302-24668c1042ea', '9a9e0f84-d54a-5360-b80a-85b944a7afc9', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 12863.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 19, NULL),
('633355f7-5ad7-5d6c-ace2-cb156be6026a', 'c859564a-2004-5811-b088-d41570340ece', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 8575.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 20, NULL),
('5a68ddd6-1d61-5f68-9f09-3d3c2b70bba0', 'fc76d7c1-4825-58ee-941f-6c577478f521', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 13512.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 21, NULL),
('4220725e-19e0-532e-bbab-e661759e1d56', 'fb53aecb-92f8-5c64-b5f6-34c2f3eaebc7', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 8444.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 22, NULL),
('2b2e14b8-4c54-5e44-91b9-8b064d87a35d', 'a5d63d3a-3346-5059-9267-8072b70b14c6', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 11822.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 23, NULL),
('47f0a560-f006-549a-8c4e-89800d35ae30', 'cc3fc97a-6b8f-5bb1-b6ad-59b6d71669e5', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 9785.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 24, NULL),
('2bb110b7-7a50-5d36-a6f2-f8bff3c8a2b9', 'ecca1e45-48c7-527f-97a0-177802196283', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 14532.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 25, NULL),
('9d426cff-6197-5c31-9af5-674ec904f86a', '1148f5e8-debc-5cdd-bae5-c5ef75789e1d', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 7782.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 26, NULL),
('215ff764-c9f5-5cc7-a183-20a587367113', 'ef53d999-d0f0-5f36-8ea2-90c9cffbc408', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 8835.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 27, NULL),
('1a249f41-a0bb-5754-adc9-95575c04d530', '20dcb845-03a2-5ff5-83be-230130f08b15', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 19063.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 28, NULL),
('bfadf8a1-7b1e-58a8-8b0b-0d2a6b547385', '201e3ceb-a3c8-59ed-b146-1b6f19961394', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 11953.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 29, NULL),
('cf40f4ba-6a01-5075-9e80-b2431a80e800', 'adca1f7d-c72d-502e-9cb5-278029509bd2', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 13995.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 30, NULL),
('7ce72fdb-0787-51ee-8774-ad726ab5b421', '8ac164be-7cb8-5e39-974b-cc80902e4a87', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 7794.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 31, NULL),
('f111b1cb-26ad-582c-839a-09aa7d74e142', '90ea36e8-0887-5298-9cb8-9e93a37398e7', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 8869.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 32, NULL),
('e4ab9afb-61ed-5ee9-8998-fcf49a5080a5', '6cbac5b5-db6a-5bfe-818e-13314e68f79f', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 13004.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 33, NULL),
('14a161cc-efc3-56a7-a805-c20c4e8dfa6b', '39468790-3565-5c7a-8bf2-f6f5cb0938d7', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 17167.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 34, NULL),
('4acc2290-1e0f-532d-86ec-a7617ad34b36', '37111e71-7ff9-5db0-ac20-ee432dd54011', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 10491.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 35, NULL),
('7489d47a-c8eb-56f8-bb69-c59b79d515dc', '37783ef5-956b-5c52-8663-4bce1ed8cc2d', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 13352.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 36, NULL),
('395c3556-5b0d-5a5f-9aa7-a8c11de58d76', 'bdbe65de-e55e-5015-a143-c43c3d2937c4', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 2623.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 37, NULL),
('917985e3-05ed-5962-8071-bc8b365ed773', '891cd221-ed78-5637-8aee-e751476cba25', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 6414.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 38, NULL),
('35f25a60-e58c-5f8d-ab8b-673b696b03d4', '893576d9-939b-5278-bc23-13e50a0049aa', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 9055.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 39, NULL),
('128da706-d289-5f2c-8a72-16210c9ac84a', '7ae5039b-6918-573b-befb-2bd1b641ac92', 'd0e096e2-aa9c-537c-8928-7aa21040f2d3', 23336.00, NULL, 'TP. Hồ Chí Minh', NULL, '2026-01-01', '2026-03-31', '
''- Giá bán trên chưa bao gồm thuế giá trị gia tăng và chưa bao gồm chi phí vận chuyển đến nơi giao hàng tương ứng với từng khu vực thuộc Tp.HCM.
- Tùy theo đối tượng khách hàng và quy mô khối lượng hàng hóa bán cho từng đối tượng mà doanh nghiệp sẽ có chính sách ưu đãi, giảm giá hoặc chiết khấu thích hợp.
- Công ty Cổ Phần Vật Liệu Xanh Đại Dũng cam kết về việc các sản phẩm, hàng hóa đề nghị công bố giá không vi phạm các quy định về khai thác, chế biến, sản xuất và kinh doanh sản phẩm, hàng hóa tương ứng; đã hiểu rõ các hành vi bị cấm trong lĩnh vực giá và nghĩa vụ của tổ chức, cá nhân sản xuất, kinh doanh theo quy định tại Khoản 2 Điều 10 và Điều 12 Luật Giá số 11/2012/QH13.', 'Chưa bao gồm chi phí vận chuyển', false, 3, 40, NULL)
ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS unburnt_brick_family_idx ON public.unburnt_brick_products(product_family, unit);
CREATE INDEX IF NOT EXISTS unburnt_brick_price_product_idx ON public.unburnt_brick_prices(product_id, effective_date);
CREATE OR REPLACE VIEW public.v_unburnt_brick_price_database WITH (security_invoker = true) AS
 SELECT p.*, r.price_id, r.source_id, r.price_ex_vat_vnd, r.price_inc_vat_vnd, r.province, r.district,
 r.effective_date, r.effective_end, r.commercial_terms, r.transport, r.transport_included,
 r.change_percent, r.source_row, r.notes AS price_notes, s.source_filename, s.source_sheet,
 s.source_period, s.document_number, s.data_status, s.notes AS source_notes
 FROM public.unburnt_brick_products p JOIN public.unburnt_brick_prices r USING(product_id)
 JOIN public.unburnt_brick_sources s USING(source_id);
CREATE OR REPLACE VIEW public.v_unburnt_brick_masonry_prices WITH (security_invoker = true) AS
 SELECT * FROM public.v_unburnt_brick_price_database WHERE application = 'masonry' AND unit = 'viên';
ALTER TABLE public.unburnt_brick_sources ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS nhaminh_authenticated_read ON public.unburnt_brick_sources;
CREATE POLICY nhaminh_authenticated_read ON public.unburnt_brick_sources FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.unburnt_brick_sources FROM anon, authenticated;
GRANT SELECT ON public.unburnt_brick_sources TO authenticated;
GRANT ALL ON public.unburnt_brick_sources TO service_role;
ALTER TABLE public.unburnt_brick_products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS nhaminh_authenticated_read ON public.unburnt_brick_products;
CREATE POLICY nhaminh_authenticated_read ON public.unburnt_brick_products FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.unburnt_brick_products FROM anon, authenticated;
GRANT SELECT ON public.unburnt_brick_products TO authenticated;
GRANT ALL ON public.unburnt_brick_products TO service_role;
ALTER TABLE public.unburnt_brick_prices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS nhaminh_authenticated_read ON public.unburnt_brick_prices;
CREATE POLICY nhaminh_authenticated_read ON public.unburnt_brick_prices FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.unburnt_brick_prices FROM anon, authenticated;
GRANT SELECT ON public.unburnt_brick_prices TO authenticated;
GRANT ALL ON public.unburnt_brick_prices TO service_role;
REVOKE ALL ON public.v_unburnt_brick_price_database, public.v_unburnt_brick_masonry_prices FROM anon, authenticated;
GRANT SELECT ON public.v_unburnt_brick_price_database, public.v_unburnt_brick_masonry_prices TO authenticated, service_role;
COMMIT;
SELECT 'sources' AS table_name, count(*) FROM public.unburnt_brick_sources
UNION ALL SELECT 'products', count(*) FROM public.unburnt_brick_products
UNION ALL SELECT 'prices', count(*) FROM public.unburnt_brick_prices;
