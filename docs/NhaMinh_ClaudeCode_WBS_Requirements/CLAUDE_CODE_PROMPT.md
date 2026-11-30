# NHÀ MÌNH — Construction Lifecycle & WBS Engine

Bạn là Senior Full-stack Engineer, Product Architect và UX Engineer. Hãy triển khai module quản lý vòng đời xây nhà dân dụng Việt Nam vào repository NHÀ MÌNH hiện hữu. Đọc `REQUIREMENTS.md`, `wbs-template.json`, `project-examples.json`, `material-adapters.json` trong cùng thư mục trước khi viết code. Đây là đặc tả tổng quát, không phải tiến độ một căn nhà cụ thể.

## Quy trình làm việc
1. Audit repo: đọc CLAUDE.md, package manifest, routes, UI components, Supabase migrations, generated types, auth, RLS, project ownership, existing material catalog, task/progress/budget features. Báo cáo file sẽ sửa, schema hiện tại, conflicts và kế hoạch ngắn. Sau đó triển khai, không dừng ở mockup.
2. Tái sử dụng stack, naming conventions và design system hiện hữu. Không tạo app thứ hai, không thay authentication, không phá route hay schema đang chạy. Nếu chưa có bảng tương đương, thêm migration additive; nếu đã có, mở rộng hoặc adapter. Không drop/truncate dữ liệu, không chạy migration production từ xa, không đưa service_role key vào client.
3. Xây dựng master template versioned, rules engine tạo project plan, UI quản lý theo phase và location, liên kết catalog vật liệu và checklist nghiệm thu. Seed từ JSON bằng migration hoặc script phù hợp stack hiện tại. Không giả định toàn bộ material views đã được import.
4. Viết unit/integration tests và RLS tests; chạy lint, typecheck, build, test hiện có. Sửa lỗi phát sinh từ thay đổi. Không tuyên bố test pass nếu chưa chạy.
5. Trả về implementation summary, files changed, migration/seed commands, test results, limitations, screenshots nếu môi trường cho phép. Không tự triển khai production.

## Product principles
- Mobile-first, tiếng Việt mặc định, thân thiện chủ nhà không chuyên; giao diện chỉ hiện hạng mục chính, drill-down khi cần.
- 5 phase: Chuẩn bị / Phần thô / Hoàn thiện / Nội thất / Bàn giao & bảo hành. 3 phase thi công chính phải luôn dễ nhận biết, nhưng có thể tắt theo phạm vi dự án.
- Không hardcode số tầng, tên phòng, ngày bắt đầu/kết thúc, nhà thầu hoặc đơn giá. Tách WBS (what) và location (where).
- Dữ liệu JSON là seed mẫu có thể mở rộng, không phải tiêu chuẩn bắt buộc hoặc thiết kế kết cấu. Không tự chọn phương án móng/kết cấu, không sinh thời lượng hoặc khối lượng như một dự toán đã xác minh.
- Mỗi công việc thực tế có ID riêng, liên kết template version, vị trí, owner, trạng thái, kế hoạch, thực tế, vật liệu, checklist, ảnh, chi phí. Có thể thêm/bỏ/đổi nhóm công việc riêng của project mà không sửa master.
- Phân kỳ quản lý không đồng nghĩa tất cả task của phase trước phải hoàn thành. Dependency và nghiệm thu theo vị trí thực tế; không gán mặc định Finish-to-Start cho toàn bộ phase.
- Không sao chép bảng giá thành giá thị trường hiện tại; luôn hiện nguồn, ngày hiệu lực, VAT, đơn vị, khu vực và trạng thái xác minh.

## Definition of Done
Đáp ứng acceptance criteria trong REQUIREMENTS.md; chạy được workflow tạo công trình → preview → generate → cập nhật task → nghiệm thu → gắn vật liệu → theo dõi tiến độ/chi phí. Thực hiện theo từng vertical slice có thể kiểm thử, không chỉ tạo dữ liệu giả ở frontend.
