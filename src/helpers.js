// Các hàm tiện ích chuẩn hóa mã, tính số bản còn và định dạng dòng sách.
const { daysBetween } = require('./dates');

function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function availableCopies(book, loans) {
  let borrowed = 0;
  for (const loan of loans) {
    if (loan.book === book.code && loan.return_date === null) {
      borrowed += 1;
    }
  }
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  const remaining = availableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies}`;
}

function findByCode(list, rawCode) {
  const target = normalizeCode(rawCode);
  return list.find(item => normalizeCode(item.code) === target) || null;
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const loan of loans) {
    const match = /^PM(\d+)$/i.exec(String(loan.code || ''));
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) maxNum = num;
    }
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function isOverdueLoan(loan, currentDate) {
  return loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0;
}

function hasOverdueLoan(readerCode, loans, currentDate) {
  return loans.some(loan => loan.reader === readerCode && isOverdueLoan(loan, currentDate));
}

function countActiveLoans(readerCode, loans) {
  let count = 0;
  for (const loan of loans) {
    if (loan.reader === readerCode && loan.return_date === null) {
      count += 1;
    }
  }
  return count;
}

function stripAccents(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

module.exports = {
  normalizeCode,
  availableCopies,
  formatBookLine,
  findByCode,
  nextLoanCode,
  isOverdueLoan,
  hasOverdueLoan,
  countActiveLoans,
  stripAccents,
};
