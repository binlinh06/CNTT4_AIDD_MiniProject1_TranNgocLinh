// Xử lý từng lệnh của ứng dụng thư viện sách.
const { readData, writeData } = require('./store');
const { today, addDays, formatDate } = require('./dates');
const { formatBookLine, findByCode, nextLoanCode } = require('./helpers');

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

module.exports = {
  cmdBooks,
  cmdBorrow,
};
