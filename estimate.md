# Estimate

Báo cáo của skill chấm SWP: [swp-report/report.html](./swp-report/report.html). Tải về rồi mở bằng trình duyệt.

Tổng: <!--=leaves-->143<!--/=--> issue, **<!--=swp-->681<!--/=--> SWP, <!--=hours-->2.043<!--/=--> giờ**. Issue lớn nhất là <!--=max-swp-->10<!--/=--> SWP.

SWP (Standard Work Point) tra từ bảng của skill `tkm:estimate-swp` theo hai trục: Scope là việc rộng tới đâu, Complexity là khó tới đâu. Giờ là giờ làm tập trung của một người.

## Issue mẫu skill chọn để kiểm

Skill tự chọn năm issue đại diện: nhỏ nhất, trung vị, lớn nhất, lệch nhất và kém chắc nhất. PL chốt năm issue này, rồi skill sửa theo các issue cùng loại.

<!-- table:swp-review -->
| Issue | Skill chấm (Scope × Complexity → SWP) | PL chốt | Lý do |
| --- | --- | --- | --- |
| [#60] Chốt với khách: thang hạng 目利き và mẫu phiếu in tại chợ | 1 × 0 → 1 (rất dễ) | 1 (rất dễ) | PL giữ nguyên. Căn cứ: một lượt hỏi, không có việc kỹ thuật |
| [#34] Đăng nhập, hết phiên sau 30 phút, khoá tạm khi sai nhiều lần | 3 × 2 → 5 (dễ) | 5 (dễ) | PL giữ nguyên. Căn cứ: Cognito làm sẵn phần đăng nhập, còn lại là một API, một màn hình và xử lý hết phiên |
| [#161] Chạy thử chuyển dữ liệu lần 1 trên staging | 5 × 3 → 10 (vừa) | 10 (vừa) | PL giữ nguyên. Căn cứ: chạy trọn quy trình và đối soát với khách, thường phải chạy lại ít nhất một lần |
| [#22] CI/CD: test, chạy migration, phát hành, quay lui | 5 × 3 → 10 (vừa) | 10 (vừa) | PL giữ nguyên. Căn cứ: bốn phần nối nhau, và quay lui phải chạy thử được thật |
| [#43] Chốt với khách: hạng mục xét 許可, cách gỡ tạm dừng, số người duyệt | 2 × 1 → 3 (dễ) | 3 (dễ) | PL giữ nguyên. Căn cứ: ba câu hỏi, trong đó hai hình của tài liệu khách mâu thuẫn nhau |
<!-- /table -->

Mức độ: rất dễ 1 – 2 SWP, dễ 3 – 5, vừa 6 – 12, khó 13 – 25, rất khó từ 26 trở lên.

**Điểm cần để mắt:** hai hàm tính 完納奨励金 [#125] và [#126] chỉ 1 SWP mỗi hàm, vì LAB-4 đã có sẵn hàm mẫu và số để kiểm. Phần khó của 完納奨励金 nằm ở các issue khác: cả epic là <!--=incentive-swp-->62<!--/=--> SWP.

**Sau khi LAB-4 lên bản 0.2.0**, 52 issue được sửa nội dung nhưng giữ nguyên điểm. Một AI chấm riêng so nội dung cũ với mới và thấy 49 issue không đổi mức. Ba issue còn lại:

| Issue | Điểm đang dùng | AI đề xuất | Vì sao |
| --- | --- | --- | --- |
| [#39] Viết spec MASTER | 5 | 4 | Phần mở ngày bằng tay đã có thiết kế ở LAB-4 |
| [#42] Ngày nghiệp vụ và mở ngày bằng tay | 5 | 6 | Thêm trường hợp hai người cùng bấm mở ngày và trường hợp thiếu lịch |
| [#127] Ghi và sửa ngày thanh toán | 3 | 3 | Khó hơn một mức vì kỳ đã chốt vẫn sửa được, nhưng tra bảng vẫn ra 3 |

PL chốt giữ nguyên điểm đang dùng, ngày 29/12/2026. Hai đề xuất đầu bù nhau nên tổng không đổi. Với [#42], thiết kế LAB-4 đã có sẵn ràng buộc chặn mở hai ngày cùng lúc, là lý do chính để tăng điểm. Báo cáo HTML chụp lại lúc chấm, vì vậy vài tiêu đề trong đó là tiêu đề cũ.

## Cách quy ra giờ

**Giờ = SWP × <!--=hours-per-swp-->3<!--/=-->**, áp dụng cho mọi issue, không có ngoại lệ.

Hệ số này lấy từ năm issue tách nhỏ thành từng bước để ước giờ, trước khi biết tổng:

| Issue | SWP | Các bước | Giờ | Giờ mỗi SWP |
| --- | --- | --- | --- | --- |
| [#60] hỏi khách về hạng 目利き | 1 | Soạn câu hỏi 1, dịch và gửi 1, ghi câu trả lời vào issue 1 | 3 | 3,0 |
| [#43] hỏi khách về 許可 | 3 | So hai hình đang mâu thuẫn và nêu phương án 3, dịch và gửi 2, họp 1, sửa spec và dữ liệu tham chiếu 3 | 9 | 3,0 |
| [#33] khung API | 5 | Phiên và CSRF 6, đổi mã lỗi 4, xử lý chờ khoá 2, test 4, sửa sau review 2 | 18 | 3,6 |
| [#22] CI/CD | 10 | Test và build 8, migration 6, phát hành hai môi trường 6, quay lui 4, sửa sau review 4 | 28 | 2,8 |
| [#161] chạy thử chuyển dữ liệu | 10 | Chuẩn bị bản sao 4, chạy trọn quy trình 8, đối soát 6, sửa và chạy lại 6, biên bản 4 | 28 | 2,8 |

Trung vị là 3,0. Đây là ước lượng, chưa phải số đo.

**Vì sao chọn cách này:**

- SWP đã gộp cả độ rộng và độ khó, nên một hệ số là đủ. Mỗi mức điểm một hệ số riêng thì cần số đo thật mới dựng được.
- PL sửa SWP thì giờ tự đổi theo. Không có hai con số phải giữ cho khớp.
- Tính theo tốc độ thật của đội (velocity) chính xác hơn nhưng chưa có sprint thật nào để đo.

**Áp dụng nhất quán:**

- Giờ gồm: code hoặc viết, unit test, sửa sau review. Không gồm: họp, review cho người khác, thời gian chờ khách.
- Epic và issue nhóm không có giờ riêng, chỉ cộng từ issue con.
- Muốn sửa giờ của một issue thì phải sửa SWP của nó và ghi lý do, không sửa tay ô giờ.
- Một ngày làm tám tiếng có sáu giờ tập trung. Kế hoạch sprint dùng con số này.
- Sau Sprint 1 và Sprint 2, so giờ thật với giờ ước. Trung vị lệch quá 20% thì đổi hệ số, một lần cho mọi issue chưa làm.

Mức tiết kiệm nhờ AI chưa được trừ vào, vì chưa có số đo.

## Tổng theo epic

<!-- table:epic-totals -->
| Epic | Số issue | Tổng SWP | Tổng giờ | Ghi chú |
| --- | --- | --- | --- | --- |
| [#1] Hạ tầng và CI/CD trên AWS Tokyo | 9 | 44 | 132 | 1 câu hỏi khách |
| [#2] Schema, trigger và khung test cơ sở dữ liệu | 5 | 26 | 78 | 1 bộ test riêng |
| [#3] Đăng nhập, phân quyền và khung ứng dụng | 10 | 53 | 159 | 1 câu hỏi khách, 2 spec, kế hoạch |
| [#4] Master, lịch chợ và ngày nghiệp vụ | 4 | 21 | 63 | 1 spec, kế hoạch |
| [#5] Tư cách tham gia: 許可, 承認, 登録 | 15 | 66 | 198 | 1 câu hỏi khách, 2 spec, kế hoạch |
| [#6] Tiếp nhận lô và ghi kết quả 目利き | 8 | 33 | 99 | 1 câu hỏi khách |
| [#7] Giao dịch 相対取引 (luồng chính, khoảng 90% giá trị) | 11 | 58 | 174 | 1 câu hỏi khách, 1 spec, kế hoạch, 1 bộ test riêng |
| [#8] Kết quả せり (chỉ ghi kết quả cuối cùng) | 2 | 6 | 18 | chỉ có code |
| [#9] Điều chỉnh sau xác nhận (FORM-CORR-01) | 7 | 31 | 93 | 1 câu hỏi khách, 1 bộ test riêng |
| [#10] Giao hàng 引渡し | 7 | 25 | 75 | 1 câu hỏi khách |
| [#11] Ghi khi mất mạng và đồng bộ | 7 | 45 | 135 | 1 câu hỏi khách, 1 spec, kế hoạch, 1 bộ test riêng |
| [#12] Quy chế chợ và biểu phí (業務規程) | 6 | 21 | 63 | 1 câu hỏi khách |
| [#13] Đối soát, khoá ngày và CSV kế toán | 11 | 47 | 141 | 2 câu hỏi khách, 1 bộ test riêng |
| [#14] 完納奨励金: tiền thưởng trả đủ trong hạn | 15 | 62 | 186 | 3 câu hỏi khách, 2 bộ test riêng |
| [#15] Thông báo, batch nền và giám sát | 7 | 40 | 120 | 1 spec, kế hoạch |
| [#16] Báo cáo, tranh chấp, tra cứu audit và dashboard | 12 | 55 | 165 | 1 câu hỏi khách, 2 spec, kế hoạch |
| [#17] Chuyển dữ liệu cũ | 7 | 48 | 144 | 1 câu hỏi khách, 2 spec, kế hoạch |
| **Tổng** | **143** | **681** | **2.043** |  |
<!-- /table -->

Skill tự nhận là kém chắc ở <!--=low-confidence-->5<!--/=--> issue, đều là issue hỏi khách: chưa biết khách trả lời ngay hay phải hỏi nhiều lượt.

## So với estimate LAB-1

LAB-1 tính bằng MD, mỗi MD là một ngày tám tiếng. Để so được, giờ của LAB-5 chia cho sáu giờ tập trung mỗi ngày.

Bảng này so phần lập trình, test và hạ tầng. <!--=bridge-issues-->26<!--/=--> issue viết spec và hỏi khách của BrSE (<!--=bridge-swp-->70<!--/=--> SWP, <!--=bridge-md-->35<!--/=--> MD) để riêng, vì LAB-1 tính phần này theo tỷ lệ chung cho cả dự án, không tách theo chức năng.

<!-- table:lab1-comparison -->
| Phần | LAB-1 (MD) | LAB-5 (MD) | Chênh | Vì sao |
| --- | --- | --- | --- | --- |
| [#1] Hạ tầng và CI/CD trên AWS Tokyo | 30 (FT-53 + P6 hạ tầng) | 21,5 | −8,5 | LAB-1 lấy một khoản cố định 25 MD cho cả dự án, gồm cả trông hạ tầng trong IT/ST và UAT. LAB-5 chỉ đếm phần dựng. |
| [#2] Schema, trigger và khung test cơ sở dữ liệu | 7 (FT-46, 51) | 13 | +6 | LAB-4 đưa quy tắc vào DB (ADR-001), nên thêm migration 37 bảng, trigger và 36 test. LAB-1 chỉ tính ghi audit và kiểm trùng. |
| [#3] Đăng nhập, phân quyền và khung ứng dụng | 27 (FT-01 … 04, 26, 49) | 22 | −5 | Cognito làm sẵn phần lớn đăng nhập và TOTP; phần cấu hình nằm ở E01. |
| [#4] Master, lịch chợ và ngày nghiệp vụ | 4 (FT-48) | 8 | +4 | Thêm mở ngày bằng tay (PRE4-18) và nạp danh mục, lịch từ CSV. |
| [#5] Tư cách tham gia: 許可, 承認, 登録 | 23 (FT-05, 06, 08 … 10) | 28,5 | +5,5 | 許可 và 承認 đi hai thủ tục riêng (ADR-003). Thêm phần xuất, ẩn danh dữ liệu cá nhân (PREMISE P5-04). |
| [#6] Tiếp nhận lô và ghi kết quả 目利き | 22 (FT-11 … 15) | 16 | −6 | Số lượng khả dụng (FT-13, 5 MD) làm trong hàm xác nhận giao dịch của E07. Có thêm in phiếu (PREMISE P5-05). |
| [#7] Giao dịch 相対取引 (luồng chính, khoảng 90% giá trị) | 28 (FT-07, 16 … 20) | 27 | −1 | Gần bằng nhau: nhận thêm FT-13, FT-22, FT-31 nhưng bớt được nhờ một hàm xác nhận dùng chung. |
| [#8] Kết quả せり (chỉ ghi kết quả cuối cùng) | 8 (FT-21, 22) | 3 | −5 | せり dùng chung hàm xác nhận với 相対 (ADR-002), chỉ còn một nhánh xử lý và một màn hình. Lịch sử せり nằm trong TRADE_DETAIL của E07. |
| [#9] Điều chỉnh sau xác nhận (FORM-CORR-01) | 15 (FT-23 … 25) | 15 | 0 | Không đổi phạm vi. |
| [#10] Giao hàng 引渡し | 20 (FT-27 … 31) | 12 | −8 | Theo dõi giao hàng và liên kết với giao dịch (FT-27, FT-31) phần lớn nằm ở TRADE_LIST, TRADE_DETAIL của E07. |
| [#11] Ghi khi mất mạng và đồng bộ | 10 (FT-50) | 20,5 | +10,5 | LAB-1 mới tính một hàng đợi. LAB-4 thêm xử lý xung đột, đổi ca, hết phiên (ADR-007), nên có màn hình SYNC_QUEUE và bộ test mất mạng riêng. |
| [#12] Quy chế chợ và biểu phí (業務規程) | 8 (FT-35) | 10 | +2 | Thêm so sánh hai phiên bản và quay về bản cũ bằng một phiên bản mới (ADR-009). |
| [#13] Đối soát, khoá ngày và CSV kế toán | 16 (FT-32, 33, 45) | 22 | +6 | Mở lại ngày cần hai người và sinh batch R2 (PRE4-06), phép đo 60 giây, thêm Shift_JIS (PREMISE P5-02). |
| [#14] 完納奨励金: tiền thưởng trả đủ trong hạn | 18 (FT-36 … 38, 56) | 26,5 | +8,5 | LAB-1 đã báo trước +5 MD nếu tỷ lệ có nhiều bậc (Q-03). Thêm chặn chốt kỳ trước hạn trả và sửa ngày trả sau khi chốt (PRE4-19), bảng tính đối chiếu và bộ test riêng. |
| [#15] Thông báo, batch nền và giám sát | 16 (FT-39 … 41, 52) | 18 | +2 | Tách khung chạy batch dùng chung cho năm batch. |
| [#16] Báo cáo, tranh chấp, tra cứu audit và dashboard | 32 (FT-34, 42 … 44, 47) | 20 | −12 | Mười hai báo cáo dùng chung một khung truy vấn và xuất CSV. Con số này kém chắc nhất vì chưa thấy mẫu báo cáo của khách (Q-16). |
| [#17] Chuyển dữ liệu cũ | 16 (FT-54, 55) | 22,5 | +6,5 | Thêm kế hoạch chạy song song và chuyển đổi; LAB-1 để việc này ở P10. |
| **Tổng phần làm và test** | **300** | **305,5** | **+5,5** | Tổng gần nhau là tình cờ; từng dòng lệch hai chiều rồi bù cho nhau. |
<!-- /table -->

Hệ số giờ được chọn trước khi so với LAB-1, nên tổng gần nhau không phải do chỉnh số.

<!-- links -->
[#1]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/1
[#2]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/2
[#3]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/3
[#4]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/4
[#5]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/5
[#6]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/6
[#7]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/7
[#8]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/8
[#9]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/9
[#10]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/10
[#11]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/11
[#12]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/12
[#13]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/13
[#14]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/14
[#15]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/15
[#16]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/16
[#17]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/17
[#22]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/22
[#33]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/33
[#34]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/34
[#39]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/39
[#42]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/42
[#43]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/43
[#60]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/60
[#125]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/125
[#126]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/126
[#127]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/127
[#161]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/161
