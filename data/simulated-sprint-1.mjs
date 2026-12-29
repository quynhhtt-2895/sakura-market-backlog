// SIMULATED data for the sample progress report. Nobody worked on these issues and no customer answered them.
// The board, the status table, the burndown and the forecast are all computed from this log.

export const SPRINT = 'Sprint 1';
export const AS_OF = '2027-01-15'; // the report shows the end of this day

/** date, issue, status on the board from that day on, and a note when the reader needs a reason. */
export const LOG = [
  ['2027-01-04', 'E02-01', 'In Progress'],
  ['2027-01-04', 'E03-03', 'In Progress'],
  ['2027-01-04', 'E01-01', 'In Progress'],
  ['2027-01-04', 'E03-10', 'In Progress', 'Đã gửi câu hỏi cho khách.'],
  ['2027-01-04', 'E07-12', 'In Progress', 'Đã gửi câu hỏi cho khách.'],
  ['2027-01-05', 'E14-01', 'In Progress'],
  ['2027-01-06', 'E14-02', 'In Progress'],
  ['2027-01-07', 'E02-01', 'Done', 'Xong trễ một ngày. Ba khoá ngoại nối ngược giữa các nhóm bảng (`lot_movements` → `trades`, `lot_movements` → `adjustments`, `adjustments` → `deliveries`) nên phải tách thành một migration chạy sau cùng.'],
  ['2027-01-07', 'E01-01', 'Done'],
  ['2027-01-08', 'E02-02', 'In Progress'],
  ['2027-01-08', 'E02-03', 'In Progress'],
  ['2027-01-08', 'E02-04', 'In Progress'],
  ['2027-01-08', 'E04-01', 'In Progress'],
  ['2027-01-08', 'E01-09', 'In Progress', 'PL cho làm sớm một tuần vì phải chờ AWS duyệt.'],
  ['2027-01-08', 'E01-09', 'Blocked', 'Đã xác thực tên miền thử và gửi yêu cầu ra khỏi sandbox. Chờ AWS duyệt.'],
  ['2027-01-08', 'E01-03', 'In Progress'],
  ['2027-01-08', 'E03-03', 'Done', 'Xong trễ một ngày. Khi review thấy vùng chạm của ô chọn có lọc trên tablet nhỏ hơn 56 px nên phải sửa.'],
  ['2027-01-11', 'E02-03', 'Done'],
  ['2027-01-11', 'E01-03', 'Done'],
  ['2027-01-12', 'E01-02', 'In Progress'],
  ['2027-01-12', 'E02-02', 'Done'],
  ['2027-01-12', 'E02-04', 'Done'],
  ['2027-01-12', 'E04-01', 'Done'],
  ['2027-01-12', 'E03-01', 'In Progress'],
  ['2027-01-12', 'E03-10', 'Done', 'Khách trả lời: chỉ người nội bộ đăng nhập, xác thực hai lớp bằng TOTP, khoá tạm theo cơ chế có sẵn, một người của 精算 mở ngày. Đúng với giả định PRE4-02, PRE4-03, PRE4-18, PRE4-22.'],
  ['2027-01-13', 'E07-12', 'Done', 'Khách trả lời: ba nghiệp vụ này không ghi trong hệ thống. Đúng với giả định PRE4-09, PRE4-15.'],
  ['2027-01-13', 'E14-04', 'In Progress'],
  ['2027-01-13', 'E14-04', 'Done'],
  ['2027-01-13', 'E03-04', 'In Progress'],
  ['2027-01-13', 'E05-04', 'In Progress'],
  ['2027-01-13', 'E02-05', 'In Progress'],
  ['2027-01-13', 'E03-01', 'In Review'],
  ['2027-01-14', 'E03-01', 'Done'],
  ['2027-01-14', 'E05-04', 'Done'],
  ['2027-01-14', 'E01-02', 'Done'],
  ['2027-01-14', 'E01-04', 'In Progress'],
  ['2027-01-14', 'E14-05', 'In Progress'],
  ['2027-01-14', 'E07-09', 'In Progress'],
  ['2027-01-14', 'E14-01', 'Blocked', 'Khách chốt 4 trong 6 điểm: kỳ tính theo tháng, hạn trả ngày 10 tháng sau, không chốt trước hạn trả, sai ngày trả thì bù ở kỳ sau. Hai điểm còn lại (tiền trước hay sau thuế, các bậc 交付率) chờ họp nội bộ của bộ phận 精算 ngày 20/01.'],
  ['2027-01-15', 'E14-02', 'Blocked', 'Khách hẹn trả lời cùng E14-01, sau cuộc họp ngày 20/01.'],
  ['2027-01-15', 'E14-05', 'Done'],
  ['2027-01-15', 'E01-04', 'Done'],
  ['2027-01-15', 'E03-04', 'In Review', 'TL-01 review chiều 15/01 và trả lại: lỗi chờ khoá quá 3 giây đang trả 400 thay vì 503. BE-02 cần khoảng 6 giờ để sửa.'],
  ['2027-01-15', 'E02-05', 'In Progress', '33 trong 36 tình huống đã đạt trên CI. Ba tình huống còn lại lúc đạt lúc hỏng vì dùng chung dữ liệu mẫu, đang tách dữ liệu.'],
  ['2027-01-15', 'E01-09', 'Blocked', 'AWS hỏi thêm cách xử lý thư bị trả lại. INF-01 trả lời ngày 18/01.'],
];

/** Focus hours still needed for issues that are not finished at AS_OF. */
export const HOURS_LEFT = { 'E03-04': 6, 'E02-05': 6, 'E07-09': 3 };

/** For issues waiting on somebody outside the team: the day the answer is expected. */
export const ANSWER_EXPECTED = { 'E14-01': '2027-01-20', 'E14-02': '2027-01-20', 'E01-09': '2027-01-20' };

/** The risks of the report. The documents show the last harmless day of each, and what one more day of delay does. */
export const WATCHED = {
  'api-frame': ['E03-04'],
  'before-tet': ['E07-03'],
  'db-tests': ['E02-05'],
  incentive: ['E14-01', 'E14-02'],
  aws: ['E01-09'],
};

/** Japanese wording of the questions that go to the customer in Sprint 2. */
export const QUESTIONS_JA = {
  'E09-01': '修正依頼票の承認者と承認段階（金額による区分の有無）',
  'E12-01': '規程改定「年4回まで」の数え方（暦年・年度）',
  'E13-01': '会計用CSVの文字コードと消費税の端数処理の単位',
  'E11-01': '通信断のときも継続が必要な業務',
  'E13-02': '締め済みの日を再度開くことの可否',
  'E10-01': '分割引渡しの回数上限、確認者、資格を失った買い手への引渡し',
  'E06-01': '目利きの等級区分と、市場で印刷する伝票の様式',
  'E01-08': 'クラウドの契約者、保守可能な時間帯、メール送信用ドメイン、「重要」通知の種類と宛先、利用端末',
};
