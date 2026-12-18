// Xử lý từng lệnh của ứng dụng thư viện sách.
const { readData } = require('./store');
const { formatBookLine } = require('./helpers');

function cmdBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book => formatBookLine(book, loans));
  return { code: 0, lines };
}

module.exports = {
  cmdBooks,
};
