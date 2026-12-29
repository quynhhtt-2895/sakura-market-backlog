# Chia task

Backlog có <!--=epics-->17<!--/=--> epic và <!--=leaves-->143<!--/=--> issue mang điểm, chia từ thiết kế LAB-4. Kèm theo là <!--=groups-->8<!--/=--> issue nhóm để gom sub-issue. Tổng cộng <!--=issues-->168<!--/=--> issue trên GitHub.

Backlog gồm phần lập trình và test, hạ tầng, spec còn thiếu và câu hỏi cho khách. Kiểm thử tích hợp, đo tải, UAT, đào tạo và go-live thuộc giai đoạn sau theo kế hoạch LAB-1, nên không nằm ở đây.

## 1. Nguyên tắc chia task

**Dừng chia khi** một người làm trọn được issue, kiểm được bằng chính mục Nghiệm thu của nó, và không quá 10 SWP (30 giờ, khoảng 5 ngày làm). Phần nào không kiểm riêng được thì không tách.

**Tách thành issue khác khi:**

- Khác người làm: màn hình tách khỏi hàm cơ sở dữ liệu và API.
- Khác người phải chờ: việc đội tự xong được tách khỏi việc chờ khách hoặc AWS. Ví dụ S3 ([#21]) và SES ([#166]).
- Spec chưa có: viết spec là một issue, chặn issue code đi sau nó.
- Cần khách trả lời: mỗi nhóm câu hỏi là một issue, chặn đúng những việc có thể phải sửa code.

**Tách thành sub-issue khi** một hàm hoặc một thủ tục có từ hai phần sai theo kiểu khác nhau, cần bộ test khác nhau. Ví dụ khoá ngày ([#113]) có ba phần: khoá sót giao dịch, ghi một giao dịch hai lần, lệch thuế.

**Cách dùng ba cấp:**

| Cấp | Dùng cho | Có SWP và giờ riêng không |
| --- | --- | --- |
| Epic | Một phần chạy và test được trọn vẹn, theo 16 lát cắt mà LAB-4 đề xuất. Lát 16 tách làm hai: báo cáo ([#16]) và chuyển dữ liệu ([#17]) | Không, là tổng của các issue con |
| Issue | Việc giao cho một người | Có. Issue nhóm thì không, là tổng của các sub-issue |
| Sub-issue | Phần của một hàm hoặc thủ tục cần test riêng | Có |

Thứ tự làm ghi bằng quan hệ "bị chặn bởi" của GitHub, không ghi bằng lời.

**Định nghĩa xong:**

| Loại issue | Xong khi |
| --- | --- |
| Code | Đạt mọi dòng Nghiệm thu, unit test xanh trên CI, người khác đã review. Làm khác spec thì spec đã được sửa theo |
| Test | Chạy được trên CI và lưu lại kết quả. Cố ý làm sai thì test phải báo đỏ |
| Viết spec | Tech Lead và QA đọc xong không còn chỗ phải đoán |
| Hỏi khách | Có câu trả lời bằng văn bản. PREMISE.md và các issue liên quan đã cập nhật |
| Epic | Mọi issue con đã xong và luồng của epic chạy thông trên staging |

## 2. Spec → issue

| Spec LAB-4 | Epic | Issue, sub-issue | Phần spec chưa thành issue và vì sao |
| --- | --- | --- | --- |
| SAKURA_DESIGN mục 3, 4, 8, 10 · ADR-010 | [#1] | Dựng staging [#18], DB [#19], đăng nhập [#20], tệp [#21], email [#166], CI/CD [#22], production và cảnh báo [#23], diễn tập khôi phục [#24], hỏi khách [#162] | Đo 60 người dùng cùng lúc (N1): thuộc giai đoạn kiểm thử phi chức năng của LAB-1 |
| SAKURA_DB · target-schema.sql · ADR-001, 004 | [#2] | Migration [#25], trigger và view [#26], dữ liệu tham chiếu [#27], hàm dùng chung [#28], test DB [#29] | Xoá dữ liệu sau 7 năm (FT-53): để mở, xem mục 4 |
| permission-matrix · common-spec · api-conventions · error-codes · log-convention · SAKURA_DESIGN mục 7 · ADR-006 · API-ATT-01, 02 | [#3] | Viết spec [#30], [#31]. Khung màn hình [#32], khung API [#33], đăng nhập [#34], MFA [#35], tài khoản [#36], ma trận duyệt [#37], tệp đính kèm [#38]. Hỏi khách [#163] | Không còn |
| Bảng items, market_calendar, business_days · DAY_LOCK 4.6 · API-MST-02 · API-STL-06, 08 | [#4] | Viết spec [#39]. Mặt hàng [#40], lịch chợ [#41], ngày nghiệp vụ [#42] | Nút mở ngày của DAY_CLOSE: làm ở [#119] |
| PARTICIPANT_DETAIL · CREDENTIAL_DECIDE · API-PTY-01 … 09 · ADR-003 | [#5] | Hồ sơ [#45], hàm xét tư cách [#46]. 許可 [#47]: [#48], [#49]. 承認 [#50]: [#51], [#52]. 登録 [#53], tạm dừng [#54]. Màn hình [#55], [#56]. Hỏi khách [#43] | Không còn |
| screen-catalog SCR-03, SCR-05 · API-PTY-10 · PREMISE P5-04 | [#5] | Viết spec [#44], [#58]. Danh sách và cảnh báo hết hạn [#57], xuất và ẩn danh dữ liệu cá nhân [#59] | Không còn |
| LOT_INTAKE · LOT_DETAIL · LOT_RECEIVE · API-LOT-01 … 07 · PREMISE P5-05 | [#6] | Hàm nhận lô [#61], ghi 目利き [#64]. Màn hình [#62], [#63], [#65], sửa lô [#66], in phiếu [#67]. Hỏi khách [#60] | Phần mất mạng của LOT_RECEIVE 4.1: làm ở [#11] |
| AITAI_ENTRY · TRADE_DETAIL · TRADE_CONFIRM · API-TRD-01, 03 … 06 · ADR-002 | [#7] | Hàm xác nhận [#68]: [#69], [#70]. API [#71], huỷ [#74]. Màn hình [#72], [#73], [#75]. Viết spec TRADE_LIST [#76] rồi code [#77]. Test hai người bán cùng lô [#78]. Hỏi khách [#164] | Hộp lập phiếu của TRADE_DETAIL phần C: làm ở [#9] |
| SERI_RESULT · API-TRD-02 | [#8] | Nhánh せり [#79], màn hình [#80] | Quản lý phiên せり: LAB-4 để ngoài phạm vi. [#164] hỏi khách xác nhận |
| ADJUSTMENT_APPROVAL · ADJUSTMENT_APPLY · API-ADJ-01 … 04 | [#9] | Lập phiếu [#82]. Hàm duyệt [#83]: [#84], [#85]. Màn hình [#86], [#87]. Test sửa ngày đã khoá [#88]. Hỏi khách [#81] | Không còn |
| DELIVERY_RECORD · DELIVERY_ADD · API-DEL-01, 02 · API-USR-02 | [#10] | Hàm ghi giao hàng [#90]: [#91], [#92]. Người mua mất tư cách [#93], hoàn tất [#94]. Màn hình [#95], [#96]. Hỏi khách [#89] | Phần mất mạng: làm ở [#11] |
| ADR-007 · LOT_RECEIVE 4.1 · api-conventions mục 6 · SCR-32 | [#11] | Viết spec [#98]. Hàng đợi [#99], gắn vào màn hình [#100], server nhận bản ghi [#101], màn hình xử lý xung đột [#102]. Test mất mạng [#103]. Hỏi khách [#97] | Không còn |
| RULE_VERSION · RULE_PUBLISH · API-RUL-01 … 03 · ADR-009 | [#12] | Soạn [#105], duyệt và công bố [#106], quay về bản cũ [#107]. Màn hình [#108], [#109]. Hỏi khách [#104] | Không còn |
| DAY_CLOSE · DAY_LOCK · API-STL-01 … 05, 07 · ADR-008 | [#13] | Đối soát [#112]. Hàm khoá ngày [#113]: [#114], [#115], [#116]. CSV [#117], mở lại ngày [#118]. Màn hình [#119], [#120]. Đo tốc độ khoá [#121]. Hỏi khách [#110], [#111] | Gửi CSV tự động sang hệ thống kế toán: ngoài báo giá LAB-1 |
| INCENTIVE_RUN · INCENTIVE_CALC · API-INC-01 … 05 · ADR-005 | [#14] | <!--=incentive-issues-->15<!--/=--> issue, xem mục 3 | Không còn |
| SAKURA_DESIGN mục 5 (EV1, EV2, EV5, EV6), mục 8 · SCR-28, 29, 33 | [#15] | Khung batch [#137], batch tư cách [#138], gửi thông báo [#139], cảnh báo giao hàng [#140]. Viết spec [#141] rồi code [#142], [#143] | Không còn |
| screen-catalog SCR-02, 20, 21, 25, 27 | [#16] | Lấy mẫu báo cáo [#144], viết spec [#145], [#151]. Báo cáo [#146] đến [#150]. Tranh chấp [#152], [#153]. Audit [#154], dashboard [#155] | Không còn |
| PREMISE LAB-4 mục 3 (FT-54, FT-55) · SAKURA_DESIGN mục 10 | [#17] | Xin dữ liệu [#156], khảo sát và ánh xạ [#157]. Công cụ nạp [#158], [#159], đối soát [#160], chạy thử lần 1 [#161], kế hoạch chuyển đổi [#165] | Chạy thử lần 2 và ngày chuyển đổi thật: thuộc giai đoạn UAT và go-live |

Ngoài phạm vi, giữ như LAB-4: bốn option của LAB-1 và các hạng mục bán thêm của LAB-3, vì khách chưa đặt mua.

## 3. Hạng mục chịu ràng buộc đặc thù

### 完納奨励金: tiền thưởng cho người mua trả đủ trong hạn

Công thức là *tiền đủ điều kiện × 交付率 × 110/100, bỏ phần lẻ*, trễ hạn một ngày thì bằng 0. Mỗi biến trong đó có một cách sai riêng nên có issue riêng, tổng cộng <!--=incentive-issues-->15<!--/=--> issue, <!--=incentive-swp-->62<!--/=--> SWP.

| Ràng buộc | Issue | Vì sao tách riêng |
| --- | --- | --- |
| Tiền trước hay sau thuế, số bậc, kỳ tính, hạn trả, cách chốt kỳ | [#122] hỏi khách | Khách trả lời khác giả định thì có điểm chỉ đổi dữ liệu, có điểm phải sửa code. Phải biết trước khi code |
| Quy chế đổi giữa tháng | [#123] hỏi khách | RFP để ngỏ. Hai cách tính có thể lệch gấp đôi (PREMISE A5-01) |
| Bậc 交付率, hệ số 110/100, bỏ phần lẻ | [#125] | Hàm chỉ có số vào và số ra nên test hết được các mốc biên. 110/100 dễ bị nhầm với thuế suất 8% |
| Hạn trả và trả đúng hạn | [#126] | Đúng ngày hạn thì được đủ, trễ một ngày thì mất hết. "Chưa trả" khác với "chưa nhập dữ liệu" |
| Ngày người mua trả tiền | [#127] nhập tay, [#128] nạp CSV, [#134] màn hình | Do người nhập. Sót một người thì người đó mất thưởng mà không ai biết. Kỳ đã chốt vẫn sửa được ngày trả, phần chênh sang kỳ sau |
| Kỳ đã đủ điều kiện tính chưa | [#130] | Tính sớm là tính trên số chưa chốt |
| Tiền đủ điều kiện, theo quy chế của ngày giao dịch gốc | [#131] | Chọn sai phiên bản là áp tỷ lệ mới cho giao dịch cũ, lỗi đã có ở prototype LAB-2 |
| Chênh lệch của kỳ đã chốt | [#132] | Phát sinh từ hai nguồn: phiếu điều chỉnh và ngày trả sửa sau khi chốt. Phải tính lại cả kỳ gốc rồi trừ. Nhân phần chênh với tỷ lệ thì sai bậc |
| Chốt kỳ | [#133], [#135] màn hình | Chốt rồi không tính lại được, nên phải chặn chốt sớm (`E-INC-06`) |
| Kiểm chứng | [#136] lập bảng tính, [#167] khách xác nhận, [#168] chạy test | Bảng tính làm trước và độc lập với code, để test không lặp lại chỗ sai của code |

Thứ tự bắt buộc: hỏi khách → lập bảng tính → khách xác nhận bảng tính → code phần tính cho cả kỳ → chạy test. Hai issue nhóm [#124] và [#129] gom các bước của hàm tính.

### Ràng buộc khác

| Ràng buộc | Issue | Vì sao tách riêng |
| --- | --- | --- |
| 許可 (仲卸) khác 承認 (売買参加者) | [#47] và [#50] | Khác số người duyệt, khác cách gỡ tạm dừng. Gộp lại sẽ mất một nhánh |
| 相対取引 là luồng chính, せり chỉ ghi kết quả | [#7] và [#8] | 相対 chiếm khoảng 90% giá trị nên được làm trước và test kỹ hơn. せり không có hàm riêng, chỉ thêm một nhánh |
| Hai người bán cùng một lô cùng lúc | [#69], [#78] | Lỗi chỉ hiện khi chạy song song, unit test thường không bắt được |
| Chợ tự định 業務規程, tối đa bốn lần đổi mỗi năm | [#106], [#107] | Quy tắc là dữ liệu có phiên bản. Quay về bản cũ có tính là một lần đổi hay không thì tuỳ bản bị thay đã có hiệu lực chưa |
| 目利き do người quyết định | [#64], [#65] | Tiêu chí nghiệm thu cấm hệ thống chọn sẵn hoặc gợi ý hạng |
| Ngày đã khoá không sửa được | [#84], [#88], [#115] | Mọi thay đổi là bản ghi chênh lệch. Có bộ test riêng thử sửa theo mọi đường |
| Bến chợ hay mất mạng | [#11] | Cách kiểm khác hẳn: gửi lặp, mất phản hồi, đổi ca |

## 4. Chỗ hở, mâu thuẫn của spec LAB-4

Bảng này tính theo LAB-4 bản 0.2.0. Bốn chỗ hở tìm thấy ở bản 0.1.0 nay đã được xử lý trong chính LAB-4, xem đầu [PREMISE.md](./PREMISE.md).

| Spec | Chỗ hở, mâu thuẫn | Xử lý |
| --- | --- | --- |
| API-STL-05 | Thiếu lựa chọn Shift_JIS đã có trong báo giá | Đã sửa thiết kế: PREMISE P5-02 |
| API-PTY-10 | Xuất và ẩn danh dữ liệu cá nhân mới giữ mã, chưa thiết kế | Đã sửa thiết kế: PREMISE P5-04, chi tiết viết ở [#58] |
| LOT_INTAKE mục 6 | Chưa thiết kế việc in phiếu | Đã sửa thiết kế: PREMISE P5-05 |
| RULE_PUBLISH 4.1, API-RUL-03 | Giá trị `MORE_INFO` thừa | Đã sửa thiết kế: PREMISE P5-06 |
| SAKURA_DESIGN mục 7 | Người khoá ngày cần xác thực hai lớp nhưng không nằm trong nhóm phải đăng ký | Đã sửa thiết kế: PREMISE P5-08 |
| ADR-005 | Đổi quy chế giữa tháng: xét bậc trên phần nào | Giả định: PREMISE A5-01. Hỏi khách ở [#123] |
| PREMISE LAB-4 mục 3 | Chưa có mẫu báo cáo, chưa thấy dữ liệu nguồn | Giả định: PREMISE A5-04, A5-05. Hỏi khách ở [#144], [#156] |
| PRE4-18, 19, 21, 22 | Bốn giả định mới của bản 0.2.0 chưa hỏi khách: ai mở ngày, cách chốt kỳ, thông báo khẩn, khoá tạm khi sai mật khẩu | Thêm vào issue hỏi khách đã có: [#163] (Q4-06, Q4-08), [#122] (Q4-07), [#162] (Q4-09) |
| PARTICIPANT_DETAIL | Hai hình của RFP nói khác nhau về cách gỡ tạm dừng 売買参加者 | Tạo issue làm rõ: [#43] |
| Bảng disputes | Tranh chấp mở sau khi dòng đối soát đã 確認済 thì xử lý thế nào | Tạo issue làm rõ: [#151] |
| Giao dịch cũ | Dữ liệu cũ có thể không ghi bên bán, trong khi schema mới bắt buộc | Tạo issue làm rõ: [#157] |
| screen-catalog, api-list | 15 màn hình chưa có spec, 11 API mới có tên | Tạo issue viết spec: [#30], [#31], [#39], [#44], [#76], [#98], [#141], [#145], [#151] |
| SAKURA_DESIGN mục 8 (N6) | Không nói cách xoá dữ liệu sau 7 năm, trong khi LAB-1 ghi là cần có người duyệt | Để mở: bảy năm sau khi dùng mới cần, và thiết kế hiện tại không cản việc thêm sau |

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
[#18]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/18
[#19]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/19
[#20]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/20
[#21]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/21
[#22]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/22
[#23]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/23
[#24]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/24
[#25]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/25
[#26]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/26
[#27]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/27
[#28]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/28
[#29]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/29
[#30]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/30
[#31]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/31
[#32]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/32
[#33]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/33
[#34]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/34
[#35]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/35
[#36]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/36
[#37]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/37
[#38]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/38
[#39]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/39
[#40]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/40
[#41]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/41
[#42]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/42
[#43]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/43
[#44]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/44
[#45]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/45
[#46]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/46
[#47]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/47
[#48]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/48
[#49]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/49
[#50]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/50
[#51]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/51
[#52]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/52
[#53]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/53
[#54]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/54
[#55]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/55
[#56]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/56
[#57]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/57
[#58]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/58
[#59]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/59
[#60]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/60
[#61]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/61
[#62]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/62
[#63]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/63
[#64]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/64
[#65]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/65
[#66]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/66
[#67]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/67
[#68]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/68
[#69]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/69
[#70]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/70
[#71]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/71
[#72]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/72
[#73]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/73
[#74]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/74
[#75]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/75
[#76]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/76
[#77]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/77
[#78]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/78
[#79]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/79
[#80]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/80
[#81]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/81
[#82]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/82
[#83]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/83
[#84]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/84
[#85]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/85
[#86]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/86
[#87]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/87
[#88]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/88
[#89]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/89
[#90]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/90
[#91]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/91
[#92]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/92
[#93]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/93
[#94]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/94
[#95]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/95
[#96]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/96
[#97]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/97
[#98]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/98
[#99]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/99
[#100]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/100
[#101]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/101
[#102]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/102
[#103]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/103
[#104]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/104
[#105]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/105
[#106]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/106
[#107]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/107
[#108]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/108
[#109]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/109
[#110]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/110
[#111]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/111
[#112]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/112
[#113]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/113
[#114]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/114
[#115]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/115
[#116]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/116
[#117]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/117
[#118]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/118
[#119]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/119
[#120]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/120
[#121]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/121
[#122]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/122
[#123]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/123
[#124]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/124
[#125]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/125
[#126]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/126
[#127]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/127
[#128]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/128
[#129]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/129
[#130]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/130
[#131]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/131
[#132]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/132
[#133]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/133
[#134]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/134
[#135]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/135
[#136]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/136
[#137]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/137
[#138]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/138
[#139]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/139
[#140]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/140
[#141]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/141
[#142]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/142
[#143]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/143
[#144]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/144
[#145]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/145
[#146]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/146
[#150]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/150
[#151]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/151
[#152]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/152
[#153]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/153
[#154]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/154
[#155]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/155
[#156]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/156
[#157]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/157
[#158]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/158
[#159]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/159
[#160]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/160
[#161]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/161
[#162]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/162
[#163]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/163
[#164]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/164
[#165]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/165
[#166]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/166
[#167]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/167
[#168]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/168
