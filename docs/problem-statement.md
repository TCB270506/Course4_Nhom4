# Problem Statement – <Team name>

> One page maximum. Due end of Session 1 (M0). Commit as `docs/problem-statement.md`.
> Đề tài: **TeamTask – công cụ theo dõi phân công cho nhóm đồ án sinh viên**.
> Nhóm cần điền bảng Team, số liệu khảo sát ở mục 2 và xác nhận mục 4.

## Team
| Name | Student ID | Starting role |
|------|-----------|---------------|
|      |           | Product/Spec owner |
|      |           | Tech lead |
|      |           | QA/Test lead |
|      |           | Security & DevOps lead |
|      |           | Reviewer (5th member) |

## 1. Who is the user?
Sinh viên năm 2 ngành CNTT làm đồ án môn học theo nhóm 4–5 người, trong 8–10 tuần, có 1 bạn trưởng nhóm
và thường làm việc từ xa ngoài giờ học.

## 2. What is their pain?
Hiện nhóm chỉ trao đổi qua tin nhắn Zalo nên:
- Không ai biết chắc **ai đang làm phần nào**; task giao trong chat bị trôi sau vài chục tin nhắn.
- Trưởng nhóm phải nhắn hỏi tiến độ từng người trước mỗi buổi báo cáo.
- Nhóm thường phát hiện phần việc bị bỏ sót hoặc bị làm trùng chỉ 1–2 ngày trước deadline, dẫn đến nộp trễ.

Các cách đang dùng và vì sao chưa đủ:

| Cách hiện tại | Hạn chế |
|---|---|
| Nhắn Zalo / Messenger | Task trôi, không có trạng thái, khó tìm lại |
| Google Sheets chung | Ít ai cập nhật, không nhắc deadline |
| Trello / Jira | Nhiều tính năng, mất thời gian thiết lập, nhóm sinh viên bỏ dùng sau 1–2 tuần |

Bằng chứng:
- <Ghi kết quả khảo sát nhanh 5–10 nhóm trong lớp: bao nhiêu nhóm từng trễ deadline, công cụ đang dùng.>
- <Trích dẫn 1–2 câu thật từ bạn bè đã phỏng vấn.>

## 3. Proposed solution
TeamTask là web app nhỏ, một bảng task chung cho cả nhóm: mỗi task có người phụ trách, hạn chót và trạng thái
(To do / In progress / Done). Mọi thành viên nhìn thấy trong **≤ 10 giây** ai đang làm task nào, task nào đã quá hạn,
nên trưởng nhóm không phải hỏi tiến độ qua chat và 100% task đều có người phụ trách và hạn chót.

## 4. Why now / why us?
<Nhóm xác nhận lại:> Chính nhóm đang làm đồ án theo nhóm nên là người dùng đầu tiên và tự kiểm chứng được sản phẩm
trong 9 tuần của khóa. Phạm vi nhỏ (một bảng task) vừa sức một nhóm làm bán thời gian, và có thể mở rộng sang
nhiều nhóm / nhiều đồ án nếu tiếp tục ở EXE101.

## 5. First guess at the main user flow
1. Trưởng nhóm mở bảng task của nhóm.
2. Tạo task, giao người phụ trách và hạn chót.
3. Thành viên lọc ra task của mình và đổi trạng thái khi bắt đầu / hoàn thành.
4. Task quá hạn được tô đỏ để cả nhóm thấy.
5. Trưởng nhóm xem tổng quan tiến độ trước buổi báo cáo.

## 6. Risks and open questions
- Rủi ro: thành viên quên cập nhật trạng thái, bảng lại lỗi thời như Google Sheets.
- Rủi ro: chưa có đăng nhập nên ai cũng sửa được mọi task (chấp nhận ở v1, xem PRD – Out of scope).
- Ngoài phạm vi: chấm điểm, chat nội bộ, tích hợp LMS, ứng dụng di động native.
- Cần tìm hiểu: bao nhiêu nhóm trong lớp thực sự từng trễ deadline vì phân công không rõ?
- Cần tìm hiểu: mỗi đồ án một bảng riêng hay một bảng chung là đủ?
