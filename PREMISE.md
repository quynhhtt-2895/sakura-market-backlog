# PREMISE: thay đổi so với LAB-4

Bản gốc là bộ thiết kế LAB-4 phiên bản 0.2.0, ngày 29/12/2026. File này chỉ ghi phần khác đi hoặc thêm vào khi chia task. Khách chưa trả lời câu hỏi nào của LAB-1 và LAB-4.

Không bỏ tính năng nào. Các mã P5-xx, A5-xx được dùng trong nội dung issue.

Backlog được chia lần đầu từ bản 0.1.0. Bản 0.2.0 đã có sẵn bốn điểm từng ghi ở đây, nên P5-01, P5-03, P5-07 và A5-02 không còn là khác biệt. Mã của chúng để trống, không dùng lại:

| Mã cũ | Nội dung | Ở LAB-4 bản 0.2.0 |
| --- | --- | --- |
| P5-01 | Không chốt kỳ 完納奨励金 khi còn người chưa trả và chưa tới hạn | INCENTIVE_CALC 4.4, mã `E-INC-06`, PRE4-19 |
| P5-03 | Mở ngày nghiệp vụ bằng tay | DAY_LOCK 4.6, `API-STL-08`, PRE4-18. Khác bản nháp ở đây: người mở là ROLE-SETTLEMENT, không phải quản trị hệ thống |
| P5-07 | FT-26 (cấu hình ma trận phê duyệt) thuộc màn hình USER_ADMIN | traceability |
| A5-02 | Mỗi kỳ có một hạn trả, theo quy chế của ngày cuối kỳ | INCENTIVE_CALC 4.1, PRE4-19 |

## 1. Spec thêm, bỏ, sửa

| Mã | Spec LAB-4 | Loại | Trước → sau | Vì sao | Issue bị ảnh hưởng |
| --- | --- | --- | --- | --- | --- |
| P5-02 | API-STL-05, DAY_CLOSE | Thêm | **Trước:** CSV kế toán chỉ có UTF-8 kèm BOM.<br>**Sau:** người tải chọn UTF-8 (mặc định) hoặc Shift_JIS. Ký tự không có trong Shift_JIS thì báo lỗi, không thay bằng dấu "?" | Ràng buộc bị bỏ sót: báo giá LAB-1 tính cả lựa chọn Shift_JIS (giả định của Q-02) | [#117], [#120] |
| P5-04 | permission-matrix, API-PTY-10 | Thêm | **Trước:** quy định ai được xem và cách đính chính dữ liệu cá nhân. Phần xuất và ẩn danh mới giữ mã API, chờ Q4-10.<br>**Sau:** đưa cả hai vào backlog, ẩn danh cần người thứ hai duyệt. Giữ mã người tham gia để còn đối soát | FT-10 của LAB-1 gồm tra cứu, xuất và ẩn danh. Khách trả lời Q4-10 khác thì sửa thiết kế ở [#58] trước khi code | [#58] thiết kế, [#59] code |
| P5-05 | LOT_DETAIL, TRADE_DETAIL, DELIVERY_RECORD | Thêm | **Trước:** việc in chỉ là một dòng "chờ Q-12" ở LOT_INTAKE.<br>**Sau:** mỗi màn hình có nút in một phiếu PDF từ trình duyệt | Ràng buộc bị bỏ sót: báo giá LAB-1 tính ba mẫu in (giả định của Q-12), nhưng không có FT nào ghi việc này | [#60], [#67] |
| P5-06 | RULE_PUBLISH 4.1, API-RUL-03 | Bỏ | **Trước:** quyết định duyệt nhận ba giá trị, có `MORE_INFO`.<br>**Sau:** chỉ còn `APPROVED` và `REJECTED` | Mâu thuẫn trong spec: với quy chế, `MORE_INFO` và `REJECTED` cho cùng một kết quả là về bản nháp, và màn hình RULE_VERSION chỉ có nút duyệt và từ chối | [#106], [#109] |
| P5-08 | SAKURA_DESIGN mục 7 | Sửa | **Trước:** ba nhóm phải đăng ký mã xác thực (TOTP): quản trị hệ thống, quản lý quy chế, người có quyền duyệt.<br>**Sau:** thêm ROLE-SETTLEMENT | Mâu thuẫn trong spec: khoá ngày cần xác thực hai lớp, mà người khoá là ROLE-SETTLEMENT và có thể không có quyền duyệt. Giữ như cũ thì người đó không khoá được ngày | [#30], [#35] |

## 2. Giả định bổ sung

| Mã | Giả định | Chỗ spec hoặc RFP để ngỏ | Ảnh hưởng tới issue, estimate |
| --- | --- | --- | --- |
| A5-01 | Quy chế đổi giữa tháng thì tách tiền theo từng phiên bản và xét bậc riêng cho từng phần | RFP cho đổi giữa tháng nhưng không nói xét bậc trên phần nào. ADR-005 ghi hai cách tính chỉ lệch "vài yên". Thực tế có thể lệch gấp đôi: mua 600.000 yên trước và 600.000 yên sau ngày đổi, bậc 1% bắt đầu từ 1.000.000 yên, thì xét từng phần được 6.600 yên, xét trên tổng được 13.200 yên | Hỏi khách ở [#123]. Khách chọn cách kia thì sửa [#131], [#132] và bảng tính [#136]. Khách đồng ý chỉ đổi quy chế vào ngày đầu tháng thì không cần giả định này nữa |
| A5-03 | Khách trả lời mỗi câu hỏi trong 5 ngày làm việc theo lịch Nhật | LAB-4 chỉ ghi hạn theo màn hình, ví dụ "trước khi làm DAY_CLOSE", không có ngày | Lịch của <!--=questions-->16<!--/=--> issue hỏi khách và mọi issue chờ chúng. Không đổi SWP |
| A5-04 | Mười hai báo cáo dùng chung một khung lọc, phân trang và xuất CSV. Không báo cáo nào cần mẫu in riêng | Chưa có mẫu báo cáo của chợ (Q-16) | [#146] đến [#150]. Báo cáo nào cần bố cục riêng thì thêm một issue |
| A5-05 | Mọi nguồn dữ liệu cũ đều xuất được ra CSV | LAB-4 chưa thiết kế phần chuyển dữ liệu vì chưa thấy nguồn (Q-07) | [#158], [#159], [#160]. Riêng số năm thì LAB-1 đã báo: chuyển đủ 7 năm thay vì 13 tháng thì thêm 15 – 25 MD |

## 3. Hướng đã chốt

| Vấn đề | Các phương án ở LAB-4 | Phương án chốt | Vì sao |
| --- | --- | --- | --- |
| Nơi chạy hệ thống thật (ADR-010) | AWS Tokyo · dùng luôn Supabase và Vercel của bản demo · tự dựng Supabase trên AWS | AWS Tokyo | Đúng nền tảng đã báo giá, dữ liệu nằm trong tài khoản của khách. Vì vậy có epic [#1] |
| Nơi đặt quy tắc về tiền, số lượng, tư cách (ADR-001) | Hàm PostgreSQL · tầng ứng dụng với ORM · tách microservice | Hàm PostgreSQL, ứng dụng một khối | Một giao dịch chạm cùng lúc lô, tư cách và ngày nghiệp vụ, nên khoá ở một chỗ mới tránh được bán quá số lượng. Vì vậy issue được tách theo hàm, và test DB chạy từ Sprint 1 ([#29]) |
| Dựng từ đâu (PRE4-01) | Viết schema mới · làm tiếp từ prototype LAB-2 | Viết schema mới | Prototype có 21 lỗi tái hiện được, nhiều lỗi nằm ở cấu trúc bảng. Mỗi lỗi mức cao thành tiêu chí nghiệm thu, ghi mã G-xx trong issue |
| Ghi khi mất mạng (ADR-007) | Chỉ tiếp nhận lô và giao hàng · cả giao dịch · không hỗ trợ | Chỉ tiếp nhận lô và giao hàng, làm sau bản có mạng | Hai người bán cùng một lô khi mất mạng thì không có cách giải quyết đúng. Tách thành epic [#11] để luồng chính không phải chờ |
| Mở lại ngày đã khoá (PRE4-06) | Mở lại, cần hai người · không cho mở, chỉ dùng phiếu điều chỉnh | Giữ mở lại, cần hai người, xếp ở cuối epic [#13] | Còn chờ khách ([#111]). Khách không cho thì chỉ bỏ [#118] và một phần [#120] |
| Phần đang chờ khách trả lời | Chờ rồi mới làm · làm theo giả định | Làm theo giả định. Câu trả lời nào có thể làm đổi code thì chặn đúng issue đó | <!--=questions-->16<!--/=--> câu hỏi là issue riêng, có ngày gửi và hạn. Quá hạn thì PL quyết định có làm theo giả định hay không |

<!-- links -->
[#1]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/1
[#11]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/11
[#13]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/13
[#29]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/29
[#30]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/30
[#35]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/35
[#58]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/58
[#59]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/59
[#60]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/60
[#67]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/67
[#106]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/106
[#109]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/109
[#111]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/111
[#117]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/117
[#118]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/118
[#120]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/120
[#123]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/123
[#131]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/131
[#132]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/132
[#136]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/136
[#146]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/146
[#150]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/150
[#158]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/158
[#159]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/159
[#160]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/160
