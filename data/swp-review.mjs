// What the PL decided about each sample issue. An issue without an entry shows as "Chờ PL chốt" in estimate.md.
// Reviewed on 2026-12-29: the PL accepted the score of all five. The text after "Căn cứ" is the structural reason behind the score.
export const REVIEW_REASONS = {
  'E06-01': 'PL giữ nguyên. Căn cứ: một lượt hỏi, không có việc kỹ thuật',
  'E03-05': 'PL giữ nguyên. Căn cứ: Cognito làm sẵn phần đăng nhập, còn lại là một API, một màn hình và xử lý hết phiên',
  'E17-06': 'PL giữ nguyên. Căn cứ: chạy trọn quy trình và đối soát với khách, thường phải chạy lại ít nhất một lần',
  'E01-05': 'PL giữ nguyên. Căn cứ: bốn phần nối nhau, và quay lui phải chạy thử được thật',
  'E05-01': 'PL giữ nguyên. Căn cứ: ba câu hỏi, trong đó hai hình của tài liệu khách mâu thuẫn nhau',
};
