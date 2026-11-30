# Đặc tả nghiệp vụ NHÀ MÌNH — WBS v1

## 1. Phạm vi
Nhà cấp 4, nhà phố, biệt thự, cải tạo nhà, hoàn thiện căn hộ. Hỗ trợ nhà có hoặc không có tầng hầm, lửng, sân thượng, mái dốc, cọc móng. Phạm vi công việc do người dùng hoặc hồ sơ thiết kế xác định, không suy ra kỹ thuật chỉ từ loại nhà. Với cải tạo/căn hộ, mặc định bỏ kết cấu mới nếu không được chọn. Công việc kết cấu thay đổi phải được xác nhận bởi đơn vị chuyên môn.

## 2. Domain model
- Template version: immutable khi đã publish; phase, work package, task template, checklist template, dependency template, mapping material category. Mã WBS stable trong version; sort_order riêng, không dùng mã làm PK.
- Location tree: project > block (optional) > floor > room/zone. Mái, sân, móng có thể là zone. Một scope chỉ sinh task tại node đúng loại, không nhân bản vào mọi node con. Cho phép tên tùy chỉnh. Dùng existing location model nếu có.
- Project task: UUID, project_id, template version/code nullable cho custom task, location_id nullable cho project scope, phase/package, name snapshot, unit, quantity nullable, planned_start/end nullable, actual_start/end nullable, progress 0..100, status, owner, inspection_required, weight nullable. DB constraints và project-consistent foreign keys.
- Project checklist: snapshot tiêu chí từ master; trạng thái pending/pass/fail/not_applicable; lý do N/A, evidence, reviewer, reviewed_at. Inspection là record riêng có audit history; người dùng không chuyên chỉ ghi nhận, không thay thế nghiệm thu kỹ thuật.
- Dependency: predecessor_task_id/successor_task_id, type FS mặc định, optional lag nếu engine hỗ trợ; cùng project, không tự phụ thuộc, không cycle. Chỉ sinh cạnh khi cả hai task tồn tại và location mapping hợp lệ. Dependency xuyên scope phải khai báo rõ, nếu mơ hồ đưa vào preview để người dùng chọn. Không tự nối các phase.
- Material selection: canonical category key, source namespace + product_id + price_id (không dùng UUID đơn lẻ xuyên bảng), snapshot tên, đơn vị, giá, tiền tệ, VAT basis, region, effective date, source status, quantity, timestamp. Đơn vị khác nhau không tự quy đổi nếu thiếu hệ số đáng tin cậy. Không dùng giá NULL làm 0. Chi phí dự toán và thực tế tách riêng; không đếm hai lần khoản chi linked task.
- Project member/owner: reuse auth hiện hữu. RLS isolate tenant trên tất cả tables, views security_invoker, storage paths theo project và membership. Client không được ghi master published hoặc catalog giá. Kiểm tra quyền trong RPC, nhất là SECURITY DEFINER (nếu thực sự cần, fixed search_path, explicit membership checks, revoke public execute).

## 3. Auto-generation engine
Input: building_type, selected_phases, construction_scope, feature flags, floors/zones/rooms, template_version. JSON ví dụ có semantic keys; map sang IDs hiện có.
Rules: `requires_all` là AND trên flags; `room_types` chỉ áp dụng khi repeat_scope=room; project/floor/zone/room là các scope độc lập. Scope excluded không sinh task. Optional tasks mặc định chỉ sinh nếu được chọn rõ, trừ task có flag đã bật. Preview hiển thị task, vị trí, lý do bị bỏ qua, missing dependency/unknown condition warnings. Người dùng có thể edit selection trước khi commit.
Commit transactional và idempotent: unique(project_id, template_version, template_code, location_key) cho generated tasks; location_key non-null kể cả project scope. Rerun không reset status, dates, user edits, expense hoặc inspection. Không resurrect task đã được user xóa/skip nếu không xác nhận. Custom task không bị ghi đè. Không tự migrate active project sang version mới.

## 4. UI/UX
- Wizard: loại nhà → phạm vi → tầng/phòng/khu vực → preview → tạo kế hoạch. Cho skip hoặc chỉnh sau, không buộc nhập tất cả thông tin kỹ thuật.
- Overview: 5 phase cards (ẩn phase ngoài phạm vi), progress, next tasks, blockers, planned/actual cost, pending inspection. View switch theo giai đoạn / tầng-phòng. Không hiển thị 200+ task cùng lúc.
- Task list: search, filter phase/location/status, collapse packages; statuses chưa làm/đang làm/bị chặn/chờ nghiệm thu/hoàn thành/bỏ qua. Task detail: kế hoạch, tiến độ, checklist, ảnh, vật liệu, chi phí, ghi chú, dependencies. Cho tạo custom task và đổi vị trí nếu hợp lệ.
- Mobile: existing UI tokens, responsive, keyboard accessible, empty/loading/error states, tiếng Việt dễ hiểu. Không dùng icon đơn độc cho thao tác quan trọng.
- Progress: weighted average theo weights do user xác nhận, nếu chưa có thì equal-weight và ghi rõ là theo số công việc, không phải % khối lượng. Loại skipped khỏi mẫu số; không có task thì N/A. Task cần nghiệm thu chỉ được completed khi checklist bắt buộc pass hoặc N/A có lý do và inspection approved. Không tự đánh giá 100% khi upload ảnh.
- Lịch: ngày kế hoạch do người dùng nhập; nếu thiếu duration/dependency thì không hiển thị critical path giả. Không ép mọi task nối tiếp. Nếu cung cấp Gantt, dùng ngày thực tế và lịch làm việc cấu hình, không hardcode ngày nghỉ.

## 5. Material integration
Đọc material-adapters.json (tên view phát hiện từ SQL đã tạo trước đây; không khẳng định chúng tồn tại trên DB triển khai). Audit actual columns, RLS và availability. Adapter per namespace hoặc existing unified catalog; expose normalized DTO. Map WBS many-to-many với category keys; một vật liệu dùng nhiều task. Khi chưa có view/catalog, show empty state và cho thêm vật liệu thủ công. Tách giá kê khai lịch sử với giá báo mua thực tế. Tránh trùng cát nghiền giữa stone/sand và nhũ tương giữa asphalt/bitumen khi có đủ chứng cứ nguồn; không xóa bảng cũ.

## 6. Acceptance criteria
AC01: tạo dự án nhà cấp 4 không cọc không hầm, không sinh các task tương ứng; bật móng cọc mới sinh task cọc.
AC02: nhà phố 3 tầng, 2 WC ở hai tầng, task chống thấm WC sinh đúng 2 lần; task pháp lý project scope đúng 1 lần; task nội thất bếp chỉ sinh tại kitchen.
AC03: căn hộ chỉ hoàn thiện/nội thất không sinh móng/cột/sàn kết cấu; cải tạo có thể chọn scope thủ công.
AC04: gọi generate 2 lần không duplicate, giữ user edits và progress; request concurrent vẫn unique; transaction rollback khi lỗi.
AC05: user A không đọc/ghi task, chi phí, ảnh, nghiệm thu của user B qua API trực tiếp; master chỉ đọc cho authenticated, quyền publish giới hạn theo mô hình admin.
AC06: dependency không tự trỏ hoặc cycle, không nối nhầm WC khác; task thiếu prerequisite báo warning hoặc blocked theo policy đã định nghĩa.
AC07: task bắt buộc nghiệm thu không completed khi checklist fail/pending; N/A có lý do và approval phù hợp; log thay đổi.
AC08: chọn vật liệu lưu đúng nguồn, VAT, unit và snapshot giá; catalog đổi giá không đổi dự toán cũ; không có giá thì hiển thị chưa có giá.
AC09: progress 0..100, skipped bị loại, empty là N/A; phép tính không double-count parent/child hoặc expense.
AC10: UI responsive, có trạng thái lỗi, retry, empty; build/typecheck/lint/tests chạy được; migration additive và rollback strategy được ghi rõ.

## 7. Phân kỳ triển khai
P0 audit + migration + seed + RLS; P1 wizard + preview + generator + task CRUD; P2 checklist + dependency + progress; P3 material adapter + cost + images; P4 test và polish. Ưu tiên vertical slice hoạt động trước, không mở rộng sang AI camera, marketplace hoặc mua hàng tự động trong scope này.

## 8. Nguồn tham khảo và giới hạn
Bảng tiến độ Thiết Thạch đã cung cấp chỉ tham khảo phân nhóm phần ngầm, phần thân, xây tô, M&E, ốp lát, sơn, cửa, bàn giao. Không dùng tên chủ đầu tư, địa chỉ, ngày hoặc duration của tài liệu để seed. Nội thất, rules, checklist, schema và examples là đặc tả thiết kế tổng quát bổ sung. Không coi checklist là tiêu chuẩn kỹ thuật/pháp lý. Các quy tắc áp dụng, thời lượng và khối lượng phải được điều chỉnh theo hồ sơ dự án.
