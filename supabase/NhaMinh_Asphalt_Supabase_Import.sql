BEGIN;
CREATE TABLE IF NOT EXISTS public.asphalt_sources (source_id uuid PRIMARY KEY, source_filename text NOT NULL, file_sha256 text NOT NULL UNIQUE, supplier text NOT NULL, document_number text, document_date date, effective_start date, effective_end date, effective_terms_raw text, price_change_reason text, data_status text NOT NULL);
CREATE TABLE IF NOT EXISTS public.asphalt_products (product_id uuid PRIMARY KEY, category_code text NOT NULL, brand text NOT NULL, product_name text NOT NULL, product_family text NOT NULL, source_category text, specification text, technical_standard text, manufacturer text, origin text, unit text NOT NULL, unit_raw text, quality_document text);
CREATE TABLE IF NOT EXISTS public.asphalt_prices (price_id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES public.asphalt_products, source_id uuid NOT NULL REFERENCES public.asphalt_sources, price_ex_vat_vnd numeric NOT NULL CHECK(price_ex_vat_vnd>=0), price_inc_vat_vnd numeric, previous_price_ex_vat_vnd numeric, change_percent numeric, change_raw text, region text, delivery_terms text, transport_included boolean, commercial_terms text, notes text, effective_date date, effective_end date, source_sheet text, source_row integer, source_price_column text, UNIQUE(source_id,source_sheet,source_row,source_price_column));
CREATE TABLE IF NOT EXISTS public.asphalt_transport_rates (rate_id uuid PRIMARY KEY, source_id uuid NOT NULL REFERENCES public.asphalt_sources, delivery_area text NOT NULL, rate_ex_vat_vnd_per_ton numeric NOT NULL, source_cell text NOT NULL, effective_date date, effective_end date);

INSERT INTO public.asphalt_sources VALUES ('8e1b51b3-c549-5ffd-a258-d07b18f46f69', '04.2026 ANCO bảng giá TT 14-2023-BXD-Đính kèm CV gửi DN R1.xlsx', 'b4f973ce1c5415455d4004d5fd6cd39cba66013bb30437e33625858ea4399f4e', 'Công ty TNHH bê tông nhựa nóng AnCo', '0108/ANCO', '2026-04-01', '2026-04-01', '2026-12-31', 'Mức giá kê khai này thực hiện từ ngày  01/04/2026 đến khi có thông báo mới (hoặc đến ngày 31 / 12 /2026).', '2. Phân tích nguyên nhân, nêu rõ biến động của các yếu tố hình thành giá tác động làm tăng hoặc giảm giá hàng hóa, dịch vụ thực hiện niêm yết giá (trường hợp thay đổi giá so với kỳ trước): do biến động về đơn giá nguyên vật liệu đầu vào', 'supplier_declared_unverified') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('da82043f-6ddd-5c7b-88bd-fbd58d2d0d58', '12', 'ANCO', 'Bê tông nhựa chặt C19', 'Bê tông nhựa chặt', 'Bê tông nhựa', 'Tấn', 'TCVN 13567-1: 2022', 'Công ty TNHH bê tông nhựa nóng AnCo', 'Việt Nam', 'tấn', 'tấn/đồng', '0510/07/LAS-XD345/T3 ') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('36db8043-56ef-5db6-b9ca-13793bc1d7d7', 'da82043f-6ddd-5c7b-88bd-fbd58d2d0d58', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 2061000, NULL, NULL, NULL, '0.3', 'TP.HCM', 'Giao tại trạm', False, ' - Đơn giá trên là đơn giá bán tại  trạm sản xuất bê tông nhựa Anco địa chỉ Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam. Đơn giá vận chuyển  đến chân công trình thì cộng thêm chi phí vận chuyển (chưa bao gồm vat) như sau:
   + Khu vực phường Tân Phú ( QL1A, Suối tiên, Quận 9 cũ) : 155,000 / tấn
   + Khu vực phường Thủ Đức ( Vincom , Quận 2, Thủ Đức cũ): 155,000 / tấn 
   + Khu vực phường Tân Hưng Thuận, Tân Thới Nhất ( Ngã 4 An Sương, Quận 12 cũ) 165,000/ tấn
  + Khu vực xá Hóc Môn ( huyện Hoc Môn cũ) : 195,000/ tấn
  + Khu vực xã Tân Phú Trung, Phước Vĩnh An và Tân Thông Hội ( Củ Chi cũ) : 220,000 / tấn
  + Khu vực Tân Sơn Nhì, Tây Thạnh, Sơn Kỳ ( quận Tân Phú cũ) : 190,000 /tấn 
  + Khu vực các phường trung tâm thành phố hồ chí minh ( Quận 1,3,4,5,6,7,10 cũ ) 195,000/ tấn
  + Khu vực TP. Vũng Tàu cũ : 210,000/tấn
  + Khu vực Thị xã Phú Mỹ cũ: 175,000/ tấn
  + Khu vực thuộc Khu công nghiệp Phú Mỹ 1, 2,3 : 135,000/ tấn
  + Khu vực phường Dĩ An: 125,000/tấn
  + Khu vực phường Thuận An: 165,000/tấn
  + Khu vực Thủ Dầu Một : 175,000/tấn
  + Khu vực xã Bàu Bàng/Phú Giáo : 195,000/tấn
  + Đơn giá vận chuyển các khu vực khác chi tiết liên hệ sdt hotline để được cập nhật. 
 ', 'Đơn giá [12]  Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam', '2026-04-01', '2026-12-31', 'Sheet1', 10, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('ac7321f6-0327-5025-97b4-8bf92672738a', '12', 'ANCO', 'Bê tông nhựa chặt C16', 'Bê tông nhựa chặt', 'Bê tông nhựa', 'Tấn', 'TCVN 13567-1: 2022', 'Công ty TNHH bê tông nhựa nóng AnCo', 'Việt Nam', 'tấn', 'tấn/đồng', '0510/05/LAS-XD345/T3 ') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('5d898cec-aa43-5b94-b788-8ffd074189b7', 'ac7321f6-0327-5025-97b4-8bf92672738a', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 2074000, NULL, NULL, NULL, '0.3', 'TP.HCM', 'Giao tại trạm', False, ' - Đơn giá trên là đơn giá bán tại  trạm sản xuất bê tông nhựa Anco địa chỉ Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam. Đơn giá vận chuyển  đến chân công trình thì cộng thêm chi phí vận chuyển (chưa bao gồm vat) như sau:
   + Khu vực phường Tân Phú ( QL1A, Suối tiên, Quận 9 cũ) : 155,000 / tấn
   + Khu vực phường Thủ Đức ( Vincom , Quận 2, Thủ Đức cũ): 155,000 / tấn 
   + Khu vực phường Tân Hưng Thuận, Tân Thới Nhất ( Ngã 4 An Sương, Quận 12 cũ) 165,000/ tấn
  + Khu vực xá Hóc Môn ( huyện Hoc Môn cũ) : 195,000/ tấn
  + Khu vực xã Tân Phú Trung, Phước Vĩnh An và Tân Thông Hội ( Củ Chi cũ) : 220,000 / tấn
  + Khu vực Tân Sơn Nhì, Tây Thạnh, Sơn Kỳ ( quận Tân Phú cũ) : 190,000 /tấn 
  + Khu vực các phường trung tâm thành phố hồ chí minh ( Quận 1,3,4,5,6,7,10 cũ ) 195,000/ tấn
  + Khu vực TP. Vũng Tàu cũ : 210,000/tấn
  + Khu vực Thị xã Phú Mỹ cũ: 175,000/ tấn
  + Khu vực thuộc Khu công nghiệp Phú Mỹ 1, 2,3 : 135,000/ tấn
  + Khu vực phường Dĩ An: 125,000/tấn
  + Khu vực phường Thuận An: 165,000/tấn
  + Khu vực Thủ Dầu Một : 175,000/tấn
  + Khu vực xã Bàu Bàng/Phú Giáo : 195,000/tấn
  + Đơn giá vận chuyển các khu vực khác chi tiết liên hệ sdt hotline để được cập nhật. 
 ', 'Đơn giá [12]  Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam', '2026-04-01', '2026-12-31', 'Sheet1', 11, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('80fea547-9af5-527b-b656-6c70ebcafa06', '12', 'ANCO', 'Bê tông nhựa chặt C12.5', 'Bê tông nhựa chặt', 'Bê tông nhựa', 'Tấn', 'TCVN 13567-1: 2022', 'Công ty TNHH bê tông nhựa nóng AnCo', 'Việt Nam', 'tấn', 'tấn/đồng', '0510/09/LAS-XD345/T3 ') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('06d0e412-14e6-58aa-b5f4-beedd5d854b9', '80fea547-9af5-527b-b656-6c70ebcafa06', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 2089000, NULL, NULL, NULL, '0.3', 'TP.HCM', 'Giao tại trạm', False, ' - Đơn giá trên là đơn giá bán tại  trạm sản xuất bê tông nhựa Anco địa chỉ Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam. Đơn giá vận chuyển  đến chân công trình thì cộng thêm chi phí vận chuyển (chưa bao gồm vat) như sau:
   + Khu vực phường Tân Phú ( QL1A, Suối tiên, Quận 9 cũ) : 155,000 / tấn
   + Khu vực phường Thủ Đức ( Vincom , Quận 2, Thủ Đức cũ): 155,000 / tấn 
   + Khu vực phường Tân Hưng Thuận, Tân Thới Nhất ( Ngã 4 An Sương, Quận 12 cũ) 165,000/ tấn
  + Khu vực xá Hóc Môn ( huyện Hoc Môn cũ) : 195,000/ tấn
  + Khu vực xã Tân Phú Trung, Phước Vĩnh An và Tân Thông Hội ( Củ Chi cũ) : 220,000 / tấn
  + Khu vực Tân Sơn Nhì, Tây Thạnh, Sơn Kỳ ( quận Tân Phú cũ) : 190,000 /tấn 
  + Khu vực các phường trung tâm thành phố hồ chí minh ( Quận 1,3,4,5,6,7,10 cũ ) 195,000/ tấn
  + Khu vực TP. Vũng Tàu cũ : 210,000/tấn
  + Khu vực Thị xã Phú Mỹ cũ: 175,000/ tấn
  + Khu vực thuộc Khu công nghiệp Phú Mỹ 1, 2,3 : 135,000/ tấn
  + Khu vực phường Dĩ An: 125,000/tấn
  + Khu vực phường Thuận An: 165,000/tấn
  + Khu vực Thủ Dầu Một : 175,000/tấn
  + Khu vực xã Bàu Bàng/Phú Giáo : 195,000/tấn
  + Đơn giá vận chuyển các khu vực khác chi tiết liên hệ sdt hotline để được cập nhật. 
 ', 'Đơn giá [12]  Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam', '2026-04-01', '2026-12-31', 'Sheet1', 12, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('be8f35a7-c6a9-56d2-ba5e-cf8f7cce8f7c', '12', 'ANCO', 'Bê tông nhựa chặt C9.5', 'Bê tông nhựa chặt', 'Bê tông nhựa', 'Tấn', 'TCVN 13567-1: 2022', 'Công ty TNHH bê tông nhựa nóng AnCo', 'Việt Nam', 'tấn', 'tấn/đồng', '0510/11/LAS-XD345/T3 ') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('3cfdf3df-340e-5a64-a568-72f6ec13eb8d', 'be8f35a7-c6a9-56d2-ba5e-cf8f7cce8f7c', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 2100000, NULL, NULL, NULL, '0.3', 'TP.HCM', 'Giao tại trạm', False, ' - Đơn giá trên là đơn giá bán tại  trạm sản xuất bê tông nhựa Anco địa chỉ Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam. Đơn giá vận chuyển  đến chân công trình thì cộng thêm chi phí vận chuyển (chưa bao gồm vat) như sau:
   + Khu vực phường Tân Phú ( QL1A, Suối tiên, Quận 9 cũ) : 155,000 / tấn
   + Khu vực phường Thủ Đức ( Vincom , Quận 2, Thủ Đức cũ): 155,000 / tấn 
   + Khu vực phường Tân Hưng Thuận, Tân Thới Nhất ( Ngã 4 An Sương, Quận 12 cũ) 165,000/ tấn
  + Khu vực xá Hóc Môn ( huyện Hoc Môn cũ) : 195,000/ tấn
  + Khu vực xã Tân Phú Trung, Phước Vĩnh An và Tân Thông Hội ( Củ Chi cũ) : 220,000 / tấn
  + Khu vực Tân Sơn Nhì, Tây Thạnh, Sơn Kỳ ( quận Tân Phú cũ) : 190,000 /tấn 
  + Khu vực các phường trung tâm thành phố hồ chí minh ( Quận 1,3,4,5,6,7,10 cũ ) 195,000/ tấn
  + Khu vực TP. Vũng Tàu cũ : 210,000/tấn
  + Khu vực Thị xã Phú Mỹ cũ: 175,000/ tấn
  + Khu vực thuộc Khu công nghiệp Phú Mỹ 1, 2,3 : 135,000/ tấn
  + Khu vực phường Dĩ An: 125,000/tấn
  + Khu vực phường Thuận An: 165,000/tấn
  + Khu vực Thủ Dầu Một : 175,000/tấn
  + Khu vực xã Bàu Bàng/Phú Giáo : 195,000/tấn
  + Đơn giá vận chuyển các khu vực khác chi tiết liên hệ sdt hotline để được cập nhật. 
 ', 'Đơn giá [12]  Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam', '2026-04-01', '2026-12-31', 'Sheet1', 13, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('78cdae17-8a2e-55ad-9ef4-09df035dd4b9', '12', 'ANCO', 'Bê tông nhựa Polime C12.5', 'Bê tông nhựa Polime', 'Bê tông thương phẩm', 'BTNP C12.5', 'TCVN 13567-2: 2022', 'Công ty TNHH bê tông nhựa nóng AnCo', 'Việt Nam', 'tấn', 'tấn', 'Theo từng dự án cụ thể') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('f3997a50-05c0-5191-879e-eef008032990', '78cdae17-8a2e-55ad-9ef4-09df035dd4b9', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 1800000, NULL, NULL, NULL, NULL, 'TP.HCM', 'Giao tại trạm', False, ' - Đơn giá trên là đơn giá bán tại  trạm sản xuất bê tông nhựa Anco địa chỉ Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam. Đơn giá vận chuyển  đến chân công trình thì cộng thêm chi phí vận chuyển (chưa bao gồm vat) như sau:
   + Khu vực phường Tân Phú ( QL1A, Suối tiên, Quận 9 cũ) : 155,000 / tấn
   + Khu vực phường Thủ Đức ( Vincom , Quận 2, Thủ Đức cũ): 155,000 / tấn 
   + Khu vực phường Tân Hưng Thuận, Tân Thới Nhất ( Ngã 4 An Sương, Quận 12 cũ) 165,000/ tấn
  + Khu vực xá Hóc Môn ( huyện Hoc Môn cũ) : 195,000/ tấn
  + Khu vực xã Tân Phú Trung, Phước Vĩnh An và Tân Thông Hội ( Củ Chi cũ) : 220,000 / tấn
  + Khu vực Tân Sơn Nhì, Tây Thạnh, Sơn Kỳ ( quận Tân Phú cũ) : 190,000 /tấn 
  + Khu vực các phường trung tâm thành phố hồ chí minh ( Quận 1,3,4,5,6,7,10 cũ ) 195,000/ tấn
  + Khu vực TP. Vũng Tàu cũ : 210,000/tấn
  + Khu vực Thị xã Phú Mỹ cũ: 175,000/ tấn
  + Khu vực thuộc Khu công nghiệp Phú Mỹ 1, 2,3 : 135,000/ tấn
  + Khu vực phường Dĩ An: 125,000/tấn
  + Khu vực phường Thuận An: 165,000/tấn
  + Khu vực Thủ Dầu Một : 175,000/tấn
  + Khu vực xã Bàu Bàng/Phú Giáo : 195,000/tấn
  + Đơn giá vận chuyển các khu vực khác chi tiết liên hệ sdt hotline để được cập nhật. 
 ', 'Đơn giá [12]  Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam', '2026-04-01', '2026-12-31', 'Sheet1', 14, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('44e85e60-5728-5e12-86ff-f14ccf9802f5', '12', 'ANCO', 'Bê tông nhựa Polime C19, C16', 'Bê tông nhựa Polime', 'Bê tông thương phẩm', 'BTNP C19', 'TCVN 13567-2: 2022', 'Công ty TNHH bê tông nhựa nóng AnCo', 'Việt Nam', 'tấn', 'tấn', 'Theo từng dự án cụ thể') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('2eb8ce14-0b17-5748-b81b-f3192962f505', '44e85e60-5728-5e12-86ff-f14ccf9802f5', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 1780000, NULL, NULL, NULL, NULL, 'TP.HCM', 'Giao tại trạm', False, ' - Đơn giá trên là đơn giá bán tại  trạm sản xuất bê tông nhựa Anco địa chỉ Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam. Đơn giá vận chuyển  đến chân công trình thì cộng thêm chi phí vận chuyển (chưa bao gồm vat) như sau:
   + Khu vực phường Tân Phú ( QL1A, Suối tiên, Quận 9 cũ) : 155,000 / tấn
   + Khu vực phường Thủ Đức ( Vincom , Quận 2, Thủ Đức cũ): 155,000 / tấn 
   + Khu vực phường Tân Hưng Thuận, Tân Thới Nhất ( Ngã 4 An Sương, Quận 12 cũ) 165,000/ tấn
  + Khu vực xá Hóc Môn ( huyện Hoc Môn cũ) : 195,000/ tấn
  + Khu vực xã Tân Phú Trung, Phước Vĩnh An và Tân Thông Hội ( Củ Chi cũ) : 220,000 / tấn
  + Khu vực Tân Sơn Nhì, Tây Thạnh, Sơn Kỳ ( quận Tân Phú cũ) : 190,000 /tấn 
  + Khu vực các phường trung tâm thành phố hồ chí minh ( Quận 1,3,4,5,6,7,10 cũ ) 195,000/ tấn
  + Khu vực TP. Vũng Tàu cũ : 210,000/tấn
  + Khu vực Thị xã Phú Mỹ cũ: 175,000/ tấn
  + Khu vực thuộc Khu công nghiệp Phú Mỹ 1, 2,3 : 135,000/ tấn
  + Khu vực phường Dĩ An: 125,000/tấn
  + Khu vực phường Thuận An: 165,000/tấn
  + Khu vực Thủ Dầu Một : 175,000/tấn
  + Khu vực xã Bàu Bàng/Phú Giáo : 195,000/tấn
  + Đơn giá vận chuyển các khu vực khác chi tiết liên hệ sdt hotline để được cập nhật. 
 ', 'Đơn giá [12]  Số 45/45, Tổ 1, KP Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai, Việt Nam', '2026-04-01', '2026-12-31', 'Sheet1', 15, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('76dd6783-7bb2-5647-b05b-9e55e9a6a678', '12', 'ANCO', 'Nhũ tương CRS1', 'Nhựa đường', 'Nhựa đường', 'CRS1', 'TCVN 8817:2011', 'Công ty TNHH bê tông nhựa nóng AnCo', NULL, 'kg', 'kg', '0303/04/LAS-XD345-T3') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('5057da0f-f25c-501c-a839-e7c2d9b481e3', '76dd6783-7bb2-5647-b05b-9e55e9a6a678', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 16700, NULL, NULL, NULL, NULL, 'TP.HCM', NULL, NULL, ' - Đơn giá trên áp dụng cho khối lượng  đặt hàng > 2000kg.
 - Áp dụng phụ thu đối với các trường hợp :
    +  Khối lượng  < 2 tấn : phụ thu 2.000.000 đ/chuyến
    +  Khối lượng < 1 tấn phụ thu 3.000.000đ/chuyến
    +  Xe chờ qua đêm phụ thu: 1.500.000/chyến
    + Xe xuống công trình trả về không tưới: 4.000.000đ/chuyến', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 16, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('74896f05-e89e-589d-a68b-1256f350acf6', '12', 'ANCO', 'Nhựa pha dầu MC70', 'Nhựa đường', 'Nhựa đường', 'MC70', 'TCVN 8817:2011', 'Công ty TNHH bê tông nhựa nóng AnCo', NULL, 'kg', 'kg', '0303/01/LAS-XD345-T3') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('307f7c56-81d7-5b40-be8e-5437b9c184c2', '74896f05-e89e-589d-a68b-1256f350acf6', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 23800, NULL, NULL, NULL, NULL, 'TP.HCM', NULL, NULL, ' - Đơn giá trên áp dụng cho khối lượng  đặt hàng > 2000kg.
 - Áp dụng phụ thu đối với các trường hợp  Khối lượng  < 2 tấn : phụ thu 2.000.000 đ/chuyến
                                                                         : Khối lượng < 1 tấn phụ thu 3.000.000đ/chuyến
                                                                         : Xe chờ qua đêm phụ thu: 1.500.000/chyến
                                                                         : Xe xuống công trình trả về không tưới: 4.000.000đ/chuyến', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 17, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('b2ef74ef-6af6-5edd-94b6-4959a20627fe', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'phường Tân Phú ( QL1A, Suối tiên, Quận 9 cũ)', 155000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('dabe446a-ead0-51ca-8ca9-7822095975a4', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'phường Thủ Đức ( Vincom , Quận 2, Thủ Đức cũ)', 155000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('0b6b3338-ead4-5926-ab14-b7a35dacfbc8', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'phường Tân Hưng Thuận, Tân Thới Nhất ( Ngã 4 An Sương, Quận 12 cũ)', 165000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('f655dd7a-a34f-54e0-91d1-6479776383a1', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'xá Hóc Môn ( huyện Hoc Môn cũ)', 195000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('6e2a7a3e-2b4d-5820-be1b-ea83dc52f1a6', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'xã Tân Phú Trung, Phước Vĩnh An và Tân Thông Hội ( Củ Chi cũ)', 220000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('d14b7e5d-faf4-5ef3-bb73-b41de2f873bd', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'Tân Sơn Nhì, Tây Thạnh, Sơn Kỳ ( quận Tân Phú cũ)', 190000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('4e503de5-6bbd-553d-8017-f52d3b80e91b', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'các phường trung tâm thành phố hồ chí minh ( Quận 1,3,4,5,6,7,10 cũ )', 195000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('b1204fd0-1dd3-50bd-85e0-83b444e98b9d', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'TP. Vũng Tàu cũ', 210000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('8684fbea-11bf-5bf3-9437-879de66a96e1', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'Thị xã Phú Mỹ cũ', 175000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('45fdd189-1afd-5352-bde7-0ff774604c55', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'thuộc Khu công nghiệp Phú Mỹ 1, 2,3', 135000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('0697e838-577f-5926-bb43-84e7dda762e5', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'phường Dĩ An', 125000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('9b1cd730-3b54-5c3c-bd23-8190232381d2', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'phường Thuận An', 165000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('47cec794-331b-5ed1-a5c5-c9e48dd49db5', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'Thủ Dầu Một', 175000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_transport_rates VALUES ('8be1f221-edd8-50aa-baaa-7e51fcb21a14', '8e1b51b3-c549-5ffd-a258-d07b18f46f69', 'xã Bàu Bàng/Phú Giáo', 195000, 'I10', '2026-04-01', '2026-12-31') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_sources VALUES ('d5090fa8-1d61-54d4-afb9-94806701c50e', 'Mẫu bảng giá TT 14-2023-BXD-Đính kèm CV gửi DN thang 04-2026 CTY GTSG.xlsx', '59a0c056dd0c9cb84c461b192bf6c45fd87448cb0e44a4a331a436495e4478d5', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', '324/CTGTSG', NULL, '2026-04-01', '2026-12-31', 'Mức giá kê khai này thực hiện từ ngày 01/ 4/ 2026 đến khi có thông báo mới (hoặc đến ngày 31/12/ 2026).', 'Lý do giá dầu diesel giảm so với thời điểm trước, trạm bê tông di dời về mỏ đá Tân Cang gần mỏ đá nên giảm được chi phívận chuyển vật liệu sản xuất.
Hiện tại nguồn nguồn đá các loại dùng cho công tác sản xuất đang khan hiếm, ưu tiên cho các công trình trọng điểm quốc gia nên đơn gia vật liệu có sự biến động tăng ', 'supplier_declared_unverified') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('6b4736b1-44e0-5e79-aa1c-ef875ef8106a', '12', 'GTSG', 'Bê tông nhựa chặt  C9,5', 'Bê tông nhựa chặt', 'Bê tông', 'BTNC 9,5', 'TCVN 13567-1 : 2022', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'tấn', 'Đồng/ tấn', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('efacf8c0-5c94-51bc-9eea-e50a79f35173', '6b4736b1-44e0-5e79-aa1c-ef875ef8106a', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 1760000, NULL, 2050000, -14.146341463414629, '-14.146341463414629', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 14, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('394e8c25-623e-5a1e-ae80-d49f52913327', '12', 'GTSG', 'Bê tông nhựa chặt C12,5', 'Bê tông nhựa chặt', 'Bê tông', 'BTNC 12,5', 'TCVN 13567-1 : 2022', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'tấn', 'Đồng/ tấn', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('722dfdaf-d27e-5189-97b6-49376b731bac', '394e8c25-623e-5a1e-ae80-d49f52913327', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 1750000, NULL, 2040000, -14.215686274509807, '-14.215686274509807', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 15, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('46318a6e-3be3-5ff6-945d-1c4f0049354e', '12', 'GTSG', 'Bê tông nhựa chặt C16', 'Bê tông nhựa chặt', 'Bê tông', 'BTNC 16', 'TCVN 13567-1 : 2022', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'tấn', 'Đồng/ tấn', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('bf6bd29a-6029-5b64-b5f2-70eb7899305a', '46318a6e-3be3-5ff6-945d-1c4f0049354e', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 1740000, NULL, 2030000, -14.285714285714292, '-14.285714285714292', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 16, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('92645c88-c93c-5066-bb0e-3048e4065cb9', '12', 'GTSG', 'Bê tông nhựa chặt C19', 'Bê tông nhựa chặt', 'Bê tông', 'BTNC 19', 'TCVN 13567-1 : 2022', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'tấn', 'Đồng/ tấn', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('c2784b74-00fe-518d-a6b0-ebc875427012', '92645c88-c93c-5066-bb0e-3048e4065cb9', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 1730000, NULL, 2020000, -14.356435643564353, '-14.356435643564353', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 17, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('1d4f71ce-e061-50c2-87ef-4acfdd4a977b', '12', 'GTSG', 'Bê tông nhựa Polime P12,5', 'Bê tông nhựa Polime', 'Bê tông', 'BTNP 12,5', 'TCVN 13567-2 : 2022', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'tấn', 'Đồng/ tấn', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('3751cb27-0dd2-5df0-97a8-d3d5d142891f', '1d4f71ce-e061-50c2-87ef-4acfdd4a977b', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 2100000, NULL, 2600000, -19.230769230769226, '-19.230769230769226', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 18, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('4a618e66-2fbe-508a-894f-486735bb6f5a', '12', 'GTSG', 'Bê tông nhựa Polime P19', 'Bê tông nhựa Polime', 'Bê tông', 'BTNP 19', 'TCVN 13567-2 : 2022', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'tấn', 'Đồng/ tấn', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('1d2c55c0-14b5-5e2d-955e-263cae6aa21a', '4a618e66-2fbe-508a-894f-486735bb6f5a', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 2080000, NULL, 2560000, -18.75, '-18.75', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 19, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('869bdf59-c431-52fd-b6e1-8995e1b28fab', '12', 'GTSG', 'Nhũ tương CRS1', 'Nhựa đường', 'Nhựa đường', 'CRS1', 'TCVN 8817:2011', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'kg', 'Đồng/ kg', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('438e3f52-bc5c-5908-96a4-feca3da73965', '869bdf59-c431-52fd-b6e1-8995e1b28fab', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 15800, NULL, 15800, 0, '0', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 20, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_products VALUES ('2f3a0cc3-e036-5d2f-9d86-bfc8775d680b', '12', 'GTSG', 'Nhũ tương CSS-1H', 'Nhựa đường', 'Nhựa đường', 'CSS-1H', 'TCVN 8817:2011', 'Công Ty Cổ Phần Công Trình Giao Thông Sài Gòn', NULL, 'kg', 'Đồng/ kg', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.asphalt_prices VALUES ('74ee473e-2d9c-5782-a83a-79b07d44deff', '2f3a0cc3-e036-5d2f-9d86-bfc8775d680b', 'd5090fa8-1d61-54d4-afb9-94806701c50e', 16500, NULL, 16500, 0, '0', 'TP.HCM', 'Giao tại trạm', False, '- Đơn giá là đơn giá bán tại trạm bê tông nhựa nóng: Tổ 1, Khu Phố Tân Cang, Phường Phước Tân, Tỉnh Đồng Nai thuộc Công ty Cổ phần Công trình Giao thông Sài Gòn bán ra ngoài phục vụ công tác duy tu đảm bảo giao thông. ', NULL, '2026-04-01', '2026-12-31', 'Sheet1', 21, 'L') ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS asphalt_products_brand_idx ON public.asphalt_products(brand,product_family);
CREATE INDEX IF NOT EXISTS asphalt_prices_product_idx ON public.asphalt_prices(product_id,effective_date);
CREATE OR REPLACE VIEW public.v_asphalt_price_database WITH (security_invoker=true) AS SELECT p.*, r.price_id,r.source_id,r.price_ex_vat_vnd,r.price_inc_vat_vnd,r.previous_price_ex_vat_vnd,r.change_percent,r.change_raw,r.region,r.delivery_terms,r.transport_included,r.commercial_terms,r.notes,r.effective_date,r.effective_end,r.source_sheet,r.source_row,r.source_price_column,s.data_status,s.source_filename FROM public.asphalt_products p JOIN public.asphalt_prices r USING(product_id) JOIN public.asphalt_sources s USING(source_id);
CREATE OR REPLACE VIEW public.v_asphalt_price_per_ton WITH (security_invoker=true) AS SELECT * FROM public.v_asphalt_price_database WHERE unit='tấn';
ALTER TABLE public.asphalt_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.asphalt_products FROM anon, authenticated;
GRANT SELECT ON public.asphalt_products TO authenticated;
GRANT ALL ON public.asphalt_products TO service_role;
DROP POLICY IF EXISTS asphalt_read_authenticated ON public.asphalt_products;
CREATE POLICY asphalt_read_authenticated ON public.asphalt_products FOR SELECT TO authenticated USING (true);
ALTER TABLE public.asphalt_prices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.asphalt_prices FROM anon, authenticated;
GRANT SELECT ON public.asphalt_prices TO authenticated;
GRANT ALL ON public.asphalt_prices TO service_role;
DROP POLICY IF EXISTS asphalt_read_authenticated ON public.asphalt_prices;
CREATE POLICY asphalt_read_authenticated ON public.asphalt_prices FOR SELECT TO authenticated USING (true);
ALTER TABLE public.asphalt_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.asphalt_sources FROM anon, authenticated;
GRANT SELECT ON public.asphalt_sources TO authenticated;
GRANT ALL ON public.asphalt_sources TO service_role;
DROP POLICY IF EXISTS asphalt_read_authenticated ON public.asphalt_sources;
CREATE POLICY asphalt_read_authenticated ON public.asphalt_sources FOR SELECT TO authenticated USING (true);
ALTER TABLE public.asphalt_transport_rates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.asphalt_transport_rates FROM anon, authenticated;
GRANT SELECT ON public.asphalt_transport_rates TO authenticated;
GRANT ALL ON public.asphalt_transport_rates TO service_role;
DROP POLICY IF EXISTS asphalt_read_authenticated ON public.asphalt_transport_rates;
CREATE POLICY asphalt_read_authenticated ON public.asphalt_transport_rates FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.v_asphalt_price_database, public.v_asphalt_price_per_ton FROM anon, authenticated;
GRANT SELECT ON public.v_asphalt_price_database, public.v_asphalt_price_per_ton TO authenticated, service_role;
COMMIT;