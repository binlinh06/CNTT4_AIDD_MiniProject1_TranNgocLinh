// Xử lý từng lệnh của ứng dụng thư viện sách.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const {
  formatBookLine,
  findByCode,
  nextLoanCode,
  availableCopies,
  isOverdueLoan,
  hasOverdueLoan,
  countActiveLoans,
  stripAccents,
} = require('./helpers');

function cmdBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book => formatBookLine(book, loans));
  return { code: 0, lines };
}

function cmdBorrow(args) {
  const rawBook = String((args && args[0]) || '').trim();
  const rawReader = String((args && args[1]) || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = findByCode(books, rawBook);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = findByCode(readers, rawReader);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const borrowDate = today();
  if (hasOverdueLoan(reader.code, loans, borrowDate)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (countActiveLoans(reader.code, loans) >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const dueDate = addDays(borrowDate, 14);
  const newLoan = {
    code: nextLoanCode(loans),
    book: book.code,
    reader: reader.code,
    borrow_date: borrowDate,
    due_date: dueDate,
    return_date: null,
  };

  writeData('loans', [...loans, newLoan]);
  return {
    code: 0,
    lines: [`Đã tạo phiếu ${newLoan.code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

function cmdReturn(args) {
  const rawCode = String((args && args[0]) || '').trim();
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = findByCode(loans, rawCode);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawCode}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const returnDate = today();
  loan.return_date = returnDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, returnDate);
  const lateNote = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateNote}`],
  };
}

function cmdOverdue() {
  const loans = readData('loans');
  const current = today();
  const overdueLoans = loans
    .filter(loan => isOverdueLoan(loan, current))
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdueLoans.map(loan => {
    const lateDays = daysBetween(loan.due_date, current);
    return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

function cmdSearch(args) {
  const rawQuery = (args || []).join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const query = stripAccents(rawQuery);
  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter(book =>
    stripAccents(book.name).includes(query) || stripAccents(book.author).includes(query)
  );

  if (!matches.length) {
    return { code: 0, lines: [`Không tìm thấy sách với từ khóa "${rawQuery}"`] };
  }

  const lines = matches.map(book => formatBookLine(book, loans));
  return { code: 0, lines };
}

module.exports = {
  cmdBooks,
  cmdBorrow,
  cmdReturn,
  cmdOverdue,
  cmdSearch,
};
