# Backlog hệ thống hỗ trợ vận hành 桜水産市場

LAB-5 · Đề: **Product A** (chợ bán buôn thủy sản) · Mã học viên: **B122895**

## Tổng quan

- **Nguồn:** chia từ bộ thiết kế LAB-4 bản 0.2.0 ngày 29/12/2026. Có thay đổi so với LAB-4: năm chỗ trong spec, bốn giả định thêm, ghi ở [PREMISE.md](./PREMISE.md).
- **Quy mô:** <!--=epics-->17<!--/=--> epic, <!--=leaves-->143<!--/=--> issue có điểm, <!--=swp-->681<!--/=--> SWP, <!--=hours-->2.043<!--/=--> giờ.
- **Tiền thưởng trả đủ trong hạn (完納奨励金)** tách thành <!--=incentive-issues-->15<!--/=--> issue, mỗi biến của công thức một issue.
- **Sprint giả lập đã chạy:** Sprint 1, 04/01/2027 – 15/01/2027. Báo cáo gửi khách có bản tiếng Việt và tiếng Nhật.

## Link

| | |
| --- | --- |
| Repo | [quynhhtt-2895/sakura-market-backlog](https://github.com/quynhhtt-2895/sakura-market-backlog) |
| Project | [Sakura Market — Backlog LAB-5 (Product A)](https://github.com/users/quynhhtt-2895/projects/1) |
| Báo cáo HTML của skill chấm SWP | [swp-report/report.html](./swp-report/report.html) |

Đã mở thử repo, Project, báo cáo và issue bằng trình duyệt không đăng nhập ngày 29/12/2026: đều xem được.

Toàn bộ tên người, ngày và tiến độ trong repo này là dữ liệu giả lập.

## Cấu trúc repo

| File, thư mục | Nội dung |
| --- | --- |
| [README.md](./README.md) | File này |
| [PREMISE.md](./PREMISE.md) | Spec sửa so với LAB-4, giả định thêm, hướng đã chốt |
| [task-breakdown.md](./task-breakdown.md) | Nguyên tắc chia task, bảng spec → issue, cách tách 完納奨励金, chỗ hở của spec |
| [estimate.md](./estimate.md) | Kết quả chấm SWP, cách quy ra giờ, tổng theo epic, so với LAB-1 |
| [progress-report.md](./progress-report.md) | Báo cáo tiến độ Sprint 1 gửi khách |
| [progress-report.ja.md](./progress-report.ja.md) | Bản tiếng Nhật của báo cáo tiến độ |
| [AI-report.md](./AI-report.md) | Cách dùng AI, cách kiểm kết quả, điều rút ra |
| [swp-report/](./swp-report/) | Báo cáo HTML của skill chấm SWP |
| [progress/](./progress/) | Biểu đồ burndown |
| [skills/](./skills/) | Skill tự viết: đưa backlog lên GitHub, tính lịch, sinh số liệu báo cáo |
| [data/](./data/) | Dữ liệu gốc: issue, điểm SWP, lịch, nhân sự và nhật ký sprint giả lập. Issue, Project và số trong các file `.md` đều sinh từ đây |
| [.gitignore](./.gitignore) | Bỏ qua thư mục làm việc tạm của công cụ AI |

## Spec → epic

<!-- table:spec-to-epic -->
| Spec LAB-4 | Epic trên Project | Ghi chú |
| --- | --- | --- |
| ADR-010 · SAKURA_DESIGN mục 3, 8, 10 | [#1] — Hạ tầng và CI/CD trên AWS Tokyo |  |
| SAKURA_DB · target-schema.sql · ADR-001 · ADR-004 | [#2] — Schema, trigger và khung test cơ sở dữ liệu | Quy tắc về tiền, số lượng, tư cách nằm trong cơ sở dữ liệu |
| permission-matrix · common-spec · api-conventions · error-codes · SAKURA_DESIGN mục 7 | [#3] — Đăng nhập, phân quyền và khung ứng dụng | Viết thêm spec LOGIN, USER_ADMIN |
| SAKURA_DB (items, market_calendar, business_days) · DAY_LOCK 4.6 · API-STL-06, 08 | [#4] — Master, lịch chợ và ngày nghiệp vụ | Viết thêm spec MASTER. Mở ngày bằng tay chỉ cho ngày đầu tiên và khi thiếu lịch chợ |
| PARTICIPANT_DETAIL · CREDENTIAL_DECIDE · ADR-003 · ADR-006 · state-transitions mục 1 | [#5] — Tư cách tham gia: 許可, 承認, 登録 | 許可 và 承認 là hai thủ tục khác nhau, không gộp |
| LOT_INTAKE · LOT_DETAIL · LOT_RECEIVE · state-transitions mục 2 | [#6] — Tiếp nhận lô và ghi kết quả 目利き | Hạng 目利き do người quyết định, hệ thống không gợi ý |
| AITAI_ENTRY · TRADE_DETAIL · TRADE_CONFIRM · ADR-002 | [#7] — Giao dịch 相対取引 (luồng chính, khoảng 90% giá trị) | Luồng chính. Phải chặn được hai người bán cùng một lô |
| SERI_RESULT · TRADE_CONFIRM · ADR-002 | [#8] — Kết quả せり (chỉ ghi kết quả cuối cùng) | Chỉ ghi kết quả cuối cùng, dùng chung hàm với 相対 |
| TRADE_DETAIL · ADJUSTMENT_APPROVAL · ADJUSTMENT_APPLY · ADR-004 | [#9] — Điều chỉnh sau xác nhận (FORM-CORR-01) | Giao dịch đã xác nhận không sửa được, chỉ ghi phần chênh lệch |
| DELIVERY_RECORD · DELIVERY_ADD | [#10] — Giao hàng 引渡し | Giao cho người mua đã mất tư cách thì cần người thứ hai xác nhận |
| ADR-007 · LOT_RECEIVE 4.1 · api-conventions mục 6 · SAKURA_DESIGN EV4 | [#11] — Ghi khi mất mạng và đồng bộ | Bến chợ hay mất mạng. Chỉ hai nghiệp vụ chạy được khi mất mạng |
| RULE_VERSION · RULE_PUBLISH · ADR-005 · ADR-009 | [#12] — Quy chế chợ và biểu phí (業務規程) | Chợ tự định quy chế, đổi tối đa bốn lần một năm |
| DAY_CLOSE · DAY_LOCK · ADR-008 | [#13] — Đối soát, khoá ngày và CSV kế toán | Ngày đã khoá không sửa được. Khoá xong trong 60 giây với 1.200 giao dịch |
| INCENTIVE_RUN · INCENTIVE_CALC · ADR-005 | [#14] — 完納奨励金: tiền thưởng trả đủ trong hạn | Tiền thưởng phụ thuộc nhiều biến, mỗi biến một issue. Xem task-breakdown.md mục 3 |
| SAKURA_DESIGN mục 5 (EV1, EV2, EV5, EV6), mục 8 | [#15] — Thông báo, batch nền và giám sát | Viết thêm spec NOTIFICATION, OPS |
| screen-catalog SCR-02, 20, 21, 25, 27 (chưa có spec) | [#16] — Báo cáo, tranh chấp, tra cứu audit và dashboard | Chưa có spec nên viết spec trước. Mẫu báo cáo chờ khách |
| PRE-10 của LAB-1 · PREMISE LAB-4 mục 3 (chưa thiết kế) | [#17] — Chuyển dữ liệu cũ | Chưa có thiết kế. Dữ liệu mẫu chờ khách |
<!-- /table -->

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
