// Planning inputs the PL can change. Everything about sprints, hours and load is computed from this file
// plus data/backlog and data/swp-scores.json.

export const HOURS_PER_SWP = 3;       // see estimate.md, section "Cách quy ra giờ"
export const FOCUS_HOURS_PER_DAY = 6; // 8 h at work, 2 h go to meetings, reviewing others, answering questions
export const CUSTOMER_ANSWER_DAYS = 5; // working days in Japan between sending a question and getting the answer

// Made-up staff codes, no real people. `skills` are the team codes used in data/backlog, strongest first.
export const PEOPLE = [
  { code: 'TL-01', skills: ['TL'], note: 'Nhận 3 issue; phần lớn thời gian để review và quyết định kỹ thuật' },
  { code: 'BE-01', skills: ['BE'], note: 'Backend' },
  { code: 'BE-02', skills: ['BE'], note: 'Backend' },
  { code: 'FS-01', skills: ['FE', 'BE'], from: 'Sprint 2', note: 'Full-stack: ưu tiên màn hình, hết việc thì nhận backend. Vào từ Sprint 2 vì Sprint 1 chưa đủ việc song song' },
  { code: 'FE-01', skills: ['FE'], note: 'Frontend' },
  { code: 'INF-01', skills: ['INF'], note: 'Hạ tầng; xong E01 thì trả về pool' },
  { code: 'QA-01', skills: ['QA'], note: 'Test trong backlog; thời gian còn lại viết kịch bản IT/ST' },
  { code: 'BR-01', skills: ['BrSE'], note: 'Spec và hỏi khách; thời gian còn lại cho Q&A, dịch, họp' },
];

// Questions the PL sends in the first week. E07-12 and E03-10 hold up work in Sprint 2.
// E14-01 and E14-02 decide the incentive formula, so there must be time for a second round of questions.
export const START_FIRST = ['E07-12', 'E03-10', 'E14-01', 'E14-02'];

// One day of the market: receive lots, sell (相対, せり), hand over, reconcile and close the day.
// Work these epics wait for goes before everything else, so the main flow runs end to end as early as possible.
export const MAIN_FLOW_EPICS = ['E06', 'E07', 'E08', 'E10', 'E13'];

// What the customer can see at each milestone, and the issues that have to be done for it.
export const MILESTONES = [
  { code: 'M1', issues: ['E01-05', 'E03-06'], name: 'Nền tảng chạy trên staging: đăng nhập hai lớp, phát hành tự động', nameJa: '検証環境の稼働（二段階認証ログイン、自動リリース）' },
  { code: 'M2', issues: ['E06-06', 'E07-06'], name: '相対 chạy thông: nhận lô, nhập và xác nhận giao dịch', nameJa: '相対取引の一連の流れ（入荷受付～取引確定）' },
  { code: 'M3', issues: ['E13-11'], name: 'Khoá ngày và xuất CSV cho kế toán', nameJa: '日次締めと会計用CSVの出力' },
  { code: 'M4', issues: ['E14-14', 'E14-17'], name: '完納奨励金 khớp bảng tính khách đã xác nhận', nameJa: '完納奨励金の計算結果が確認済みの計算表と一致' },
  { code: 'M5', issues: 'all', name: 'Xong phát triển, sẵn sàng vào IT/ST tháng 5', nameJa: '開発完了（5月の結合・総合テストへ移行可能）' },
];

export const SPRINTS = [
  ['Sprint 1', '2027-01-04', '2027-01-15'],
  ['Sprint 2', '2027-01-18', '2027-01-29'],
  ['Sprint 3', '2027-02-01', '2027-02-12'],
  ['Sprint 4', '2027-02-15', '2027-02-26'],
  ['Sprint 5', '2027-03-01', '2027-03-12'],
  ['Sprint 6', '2027-03-15', '2027-03-26'],
  ['Sprint 7', '2027-03-29', '2027-04-09'],
  ['Sprint 8', '2027-04-12', '2027-04-23'],
].map(([name, start, end]) => ({ name, start, end }));

// Vietnam: Tết 04–10/02 and Giỗ Tổ 16/04 (weekdays only). Japan: public holidays in the same period.
export const HOLIDAYS_VN = ['2027-02-04', '2027-02-05', '2027-02-08', '2027-02-09', '2027-02-10', '2027-04-16'];
export const HOLIDAYS_JP = ['2027-01-11', '2027-02-11', '2027-02-23', '2027-03-22'];

const DAY = 86_400_000;
const iso = (time) => new Date(time).toISOString().slice(0, 10);

/** Working days from `start` to `end` inclusive, as YYYY-MM-DD. */
export function workingDays(start, end, holidays = HOLIDAYS_VN) {
  const days = [];
  for (let t = Date.parse(start); t <= Date.parse(end); t += DAY) {
    const weekday = new Date(t).getUTCDay();
    if (weekday !== 0 && weekday !== 6 && !holidays.includes(iso(t))) days.push(iso(t));
  }
  return days;
}

export const PROJECT_DAYS = SPRINTS.flatMap((s) => workingDays(s.start, s.end).map((date) => ({ date, sprint: s.name })));

/** The day a question sent on `date` is expected to be answered. */
export function answerDate(date, days = CUSTOMER_ANSWER_DAYS) {
  return workingDays(iso(Date.parse(date) + DAY), iso(Date.parse(date) + 30 * DAY), HOLIDAYS_JP)[days - 1];
}
