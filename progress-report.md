# Báo cáo tiến độ Sprint 1

Hệ thống hỗ trợ vận hành 桜水産市場 · Người đọc: ban dự án phía chợ · [日本語版](./progress-report.ja.md)

| | |
| --- | --- |
| Iteration trên Project | **Sprint 1** |
| Khoảng thời gian giả lập | 04/01/2027 – 15/01/2027, số liệu chốt cuối ngày 15/01 |
| Tình trạng chung | **Cần chú ý** |

> **Số liệu giả lập cho LAB-5.** Chưa ai làm các issue này và khách chưa trả lời câu hỏi nào.

- **Đã xong** <!--=done-swp-->62<!--/=--> trên <!--=sprint-swp-->83<!--/=--> SWP (<!--=done-percent-->75<!--/=-->%). Sprint kết thúc mà còn <!--=left-issues-->6<!--/=--> issue chưa xong, chuyển sang Sprint 2.
- **Mốc đầu tiên** (nền tảng chạy trên staging) lùi từ <!--=M1-plan-->26/01<!--/=--> sang <!--=M1-now-->27/01<!--/=-->. Bốn mốc còn lại chưa đổi.
- **Cần phía chợ:** chốt nốt công thức 完納奨励金 trong cuộc họp ngày 20/01, và trả lời tám câu hỏi sẽ gửi trong tuần 18/01 ([danh sách](#việc-cần-phía-chợ-làm)).

SWP là điểm khối lượng công việc. 1 SWP tương đương <!--=hours-per-swp-->3<!--/=--> giờ làm tập trung.

## Trạng thái

<!-- table:sprint-status -->
| Trạng thái | Số issue | Tổng SWP | Ghi chú |
| --- | --- | --- | --- |
| Todo | 0 | 0 | Mọi việc của sprint đều đã bắt đầu |
| In Progress | 2 | 9 | [#29] [#76], mỗi issue còn không quá một ngày làm |
| In Review | 1 | 5 | [#33], review xong và trả lại để sửa |
| Blocked | 3 | 7 | [#166] [#122] [#123], chờ phía ngoài đội dự án |
| Done | 16 | 62 | Đã nghiệm thu theo tiêu chí ghi trong từng issue |
| **Tổng Sprint 1** | **22** | **83** |  |
<!-- /table -->

Phần đã xong: hạ tầng staging; cơ sở dữ liệu 37 bảng, có chặn sửa giao dịch đã xác nhận; hàm xét tư cách theo ngày; khung màn hình; thiết kế màn hình đăng nhập và dữ liệu gốc; hai hàm đầu tiên của 完納奨励金. Phía chợ đã trả lời hai câu hỏi ([#163], [#164]), đúng với giả định của thiết kế.

## Burndown

![Burndown Sprint 1](./progress/burndown-sprint-1.vi.svg)

<!-- table:burndown -->
| Cuối ngày | 04/01 | 05/01 | 06/01 | 07/01 | 08/01 | 11/01 | 12/01 | 13/01 | 14/01 | 15/01 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kế hoạch | 83 | 83 | 77 | 61 | 58 | 43 | 33 | 24 | 10 | 0 |
| Thực tế | 83 | 83 | 83 | 69 | 61 | 55 | 38 | 36 | 25 | 21 |
<!-- /table -->

Thực tế lệch kế hoạch ở ba chỗ:

1. **Đầu sprint, chậm một ngày.** Phần dựng cơ sở dữ liệu ([#25]) xong ngày 07/01 thay vì 06/01, vì ba liên kết nối ngược giữa các nhóm bảng phải tách thành một bước riêng. Ba việc chờ nó ([#26], [#27], [#28]) lùi theo một ngày và không gỡ lại được trong sprint.
2. **Từ 14/01, chờ bên ngoài.** Kế hoạch tính là có câu trả lời về 完納奨励金 ([#122], [#123]) trong ngày 14 và 15/01, nhưng phía chợ cần họp nội bộ ngày 20/01. Cộng với việc chờ AWS duyệt gửi email ([#166]), phần này là <!--=left-outside-->7<!--/=--> SWP.
3. **Cuối sprint, việc của đội chưa xong.** <!--=left-ours-->14<!--/=--> SWP còn lại nằm ở [#29], [#33], [#76]. Đáng lo nhất là [#33], vì việc đầu tiên của ba người ở Sprint 2 đều phải chờ nó.

## Rủi ro trễ

| Rủi ro | Issue | Ảnh hưởng tới mốc nào | Hành động | Ai làm, khi nào |
| --- | --- | --- | --- | --- |
| **Khung xử lý API bị trả lại khi review.** Đăng nhập, ngày nghiệp vụ và hồ sơ người tham gia đều phải chờ | [#33] → [#34], [#38], [#42], [#45] | M1 đã lùi sang <!--=M1-now-->27/01<!--/=-->. Xong trễ thêm một ngày thì M1 là <!--=M1-if-api-frame-late-->28/01<!--/=-->, M2 lùi từ <!--=M2-now-->26/02<!--/=--> sang <!--=M2-if-api-frame-late-->01/03<!--/=--> | Sửa và review lại trong cùng một ngày. Trong lúc chờ, làm trước phần hàm cơ sở dữ liệu của [#42] và [#45] | BE-02 sửa, TL-01 review: 18/01. BE-01, FS-01 làm phần chờ: 18/01 |
| **Công thức 完納奨励金 chưa chốt.** Còn thiếu hai điểm: tính trên tiền trước hay sau thuế, có mấy bậc 交付率 | [#122], [#123] → [#136], [#167] | M4 (<!--=M4-now-->15/04<!--/=-->). Có câu trả lời muộn nhất <!--=incentive-latest-->08/03<!--/=--> thì chưa mốc nào lùi | Gửi bảng ví dụ bằng số để cuộc họp chọn được ngay. Tới 29/01 chưa chốt thì làm theo giả định đã gửi và ghi rõ phần phải sửa nếu khác | BR-01 gửi ví dụ: 18/01. PL hỏi kết quả: 21/01, quyết định: 29/01 |
| **Hàm xác nhận giao dịch dự kiến xong đúng ngày cuối trước Tết.** Đội nghỉ 04 – 10/02, nên Sprint 3 chỉ có năm ngày làm việc | [#70] | Trễ một ngày thì phải để qua Tết: M2 lùi sang <!--=M2-if-before-tet-late-->01/03<!--/=-->, M3 từ <!--=M3-now-->23/03<!--/=--> sang <!--=M3-if-before-tet-late-->24/03<!--/=--> | Không giao thêm việc cho người làm [#70] trong tuần 01/02. Chốt phạm vi Sprint 3 trước khi sprint bắt đầu | PL chốt phạm vi: 29/01. TL-01 kiểm tiến độ [#70]: 02/02 |
| **Ba test cơ sở dữ liệu lúc đạt lúc hỏng.** Phát hành tự động cần bộ test này | [#29] → [#22] | M1, nếu xong sau <!--=db-tests-latest-->20/01<!--/=--> | Cho mỗi test dùng dữ liệu riêng. Dựng trước phần không cần test | QA-01 sửa: 18/01. INF-01 dựng phần build: 18/01 |
| **AWS chưa duyệt cho gửi email ra ngoài** | [#166] → [#23], [#139] | Chưa mốc nào, nếu được duyệt muộn nhất <!--=aws-latest-->23/03<!--/=--> | Trả lời câu hỏi của AWS. Trong lúc chờ, gửi thử tới các địa chỉ đã xác thực | INF-01 trả lời: 18/01, xem lại: 25/01 |

## Mốc dự kiến

<!-- table:milestones -->
| Mốc | Kế hoạch | Dự kiến hiện nay | Lệch |
| --- | --- | --- | --- |
| M1. Nền tảng chạy trên staging: đăng nhập hai lớp, phát hành tự động | 26/01 | 27/01 | chậm 1 ngày làm việc |
| M2. 相対 chạy thông: nhận lô, nhập và xác nhận giao dịch | 26/02 | 26/02 | không |
| M3. Khoá ngày và xuất CSV cho kế toán | 23/03 | 23/03 | không |
| M4. 完納奨励金 khớp bảng tính khách đã xác nhận | 15/04 | 15/04 | không |
| M5. Xong phát triển, sẵn sàng vào IT/ST tháng 5 | 22/04 | 22/04 | không |
<!-- /table -->

## Việc cần phía chợ làm

**Trong cuộc họp ngày 20/01**, chốt ba điểm của 完納奨励金:

- Tính trên tiền trước hay sau thuế ([#122])
- Các bậc 交付率 và ngưỡng tiền của từng bậc ([#122])
- Cách tính khi quy chế đổi giữa tháng ([#123])

**Trong tuần 18/01**, nhận tám câu hỏi dưới đây. Hạn trả lời tính năm ngày làm việc theo lịch Nhật.

<!-- table:questions -->
| Câu hỏi | Ngày gửi | Hạn trả lời | Việc đang chờ |
| --- | --- | --- | --- |
| [#81] Ma trận duyệt phiếu điều chỉnh | 18/01 | 25/01 | [#84] |
| [#104] "4 lần một năm" đếm theo năm nào | 19/01 | 26/01 | [#106] |
| [#110] Mã ký tự CSV và đơn vị làm tròn thuế | 20/01 | 27/01 | [#116] |
| [#97] Nghiệp vụ phải chạy được khi mất mạng | 20/01 | 27/01 | [#62] [#99] |
| [#111] Có cho mở lại ngày đã khoá không | 21/01 | 28/01 | [#118] |
| [#89] Số lần giao, người xác nhận, người mua mất tư cách | 21/01 | 28/01 | [#93] |
| [#60] Thang hạng 目利き và mẫu phiếu in tại chợ | 22/01 | 29/01 | [#65] [#67] |
| [#162] Tài khoản cloud, khung bảo trì, email và thông báo khẩn, thiết bị đang dùng | 22/01 | 29/01 | [#23] |
<!-- /table -->

## Sprint 2 (18/01 – 29/01)

- Phạm vi giữ nguyên: <!--=next-issues-->25<!--/=--> issue, <!--=next-swp-->107<!--/=--> SWP. Phần việc của đội chuyển từ Sprint 1 sang chỉ còn khoảng <!--=left-hours-->15<!--/=--> giờ làm.
- Cuối sprint, trên staging đăng nhập được bằng hai lớp và nhập được dữ liệu gốc.
- <!--=next-late-->[#62] [#154]<!--/=--> (màn hình tiếp nhận lô, màn hình tra cứu lịch sử thay đổi) dự kiến xong ngày <!--=next-late-done-->01/02<!--/=-->, trễ so với cuối sprint.

<!-- links -->
[#22]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/22
[#23]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/23
[#25]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/25
[#26]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/26
[#27]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/27
[#28]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/28
[#29]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/29
[#33]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/33
[#34]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/34
[#38]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/38
[#42]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/42
[#45]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/45
[#60]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/60
[#62]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/62
[#65]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/65
[#67]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/67
[#70]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/70
[#76]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/76
[#81]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/81
[#84]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/84
[#89]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/89
[#93]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/93
[#97]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/97
[#99]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/99
[#104]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/104
[#106]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/106
[#110]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/110
[#111]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/111
[#116]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/116
[#118]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/118
[#122]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/122
[#123]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/123
[#136]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/136
[#139]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/139
[#154]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/154
[#162]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/162
[#163]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/163
[#164]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/164
[#166]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/166
[#167]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/167
