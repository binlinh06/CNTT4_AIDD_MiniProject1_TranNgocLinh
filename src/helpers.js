// Các hàm tiện ích chuẩn hóa mã, tính số bản còn và định dạng dòng sách.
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

module.exports = {
  normalizeCode,
  availableCopies,
  formatBookLine,
};
