# Plan: Cài đặt ứng dụng quản lý thư viện sách (library)

**Spec:** `docs/specs/library.md`

Kế hoạch chia thành 6 task độc lập, mỗi task tuân thủ `AGENTS.md` và `docs/contract.md` (Node thuần CommonJS, đọc/ghi qua `readData`/`writeData`, lấy ngày qua `today()`, không đổi dữ liệu thật).

### Task 1: Cài đặt tiện ích số bản còn và lệnh books

**Files:**
- Create: `src/helpers.js`
- Create: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `USAGE` (`src/app.js`)
- Produces: `normalizeCode`, `availableCopies`, `formatBookLine` (`src/helpers.js`); `cmdBooks` (`src/commands.js`)

**Các bước:**
1. Tạo `src/helpers.js` với ba hàm thuần:
   - `normalizeCode(raw)`: chuyển chuỗi sang String, bỏ khoảng trắng hai đầu rồi viết hoa (`trim().toUpperCase()`).
   - `availableCopies(book, loans)`: tính `book.copies` trừ số phiếu trong `loans` có `loan.book === book.code && loan.return_date === null`.
   - `formatBookLine(book, loans)`: trả về chuỗi `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`.
2. Tạo `src/commands.js` cài đặt `cmdBooks()`: đọc `books` và `loans` qua `readData`, ánh xạ từng sách qua `formatBookLine` theo đúng thứ tự trong `books.json`, trả về `{ code: 0, lines }`.
3. Cập nhật `run(params)` trong `src/app.js`: nhận `const [cmd, ...args] = params`, gọi `cmdBooks()` khi `cmd === 'books'`; giữ nguyên trả về `{ code: 1, errors: USAGE }` cho trường hợp không gõ lệnh hoặc lệnh lạ.
4. Chạy các lệnh kiểm bên dưới và dừng lại để người làm tự đọc diff.

- Run: `node scripts/try.js books`
  Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0
- Run: `node scripts/try.js delete-all`
  Expected: `Cách dùng:`, mã thoát 1

---

### Task 2: Cài đặt lệnh borrow cơ bản tạo phiếu mượn

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`); `today`, `addDays`, `formatDate` (`src/dates.js`); `normalizeCode` (Task 1)
- Produces: `findByCode`, `nextLoanCode` (`src/helpers.js`); `cmdBorrow` (`src/commands.js`)

**Các bước:**
1. Bổ sung hai hàm vào `src/helpers.js`:
   - `findByCode(list, rawCode)`: tìm phần tử có `normalizeCode(item.code) === normalizeCode(rawCode)`.
   - `nextLoanCode(loans)`: tìm số nguyên lớn nhất của mã dạng `PM<số>` trong `loans` (mặc định 0 nếu rỗng), cộng 1 và đệm đủ 3 chữ số (`PM009` → `PM010`).
2. Bổ sung `cmdBorrow(args)` vào `src/commands.js`:
   - Lấy `rawBook = String(args[0] || '').trim()` và `rawReader = String(args[1] || '').trim()`.
   - Kiểm tra bước 1: nếu thiếu `rawBook` hoặc `rawReader` → trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
   - Đọc `books`, `readers`, `loans` qua `readData`.
   - Kiểm tra bước 2: tìm sách bằng `findByCode(books, rawBook)`; không có → trả `{ code: 1, errors: [`Không có sách ${rawBook}`] }` (giữ đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu).
   - Kiểm tra bước 3: tìm bạn đọc bằng `findByCode(readers, rawReader)`; không có → trả `{ code: 1, errors: [`Không có bạn đọc ${rawReader}`] }`.
   - Tạo phiếu mới với `code: nextLoanCode(loans)`, `book: book.code`, `reader: reader.code`, `borrow_date: today()`, `due_date: addDays(borrowDate, 14)`, `return_date: null`; lưu qua `writeData('loans', [...loans, newLoan])`.
   - Trả `{ code: 0, lines: [`Đã tạo phiếu ${newLoan.code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(newLoan.due_date)}`] }`.
3. Cập nhật `run(params)` trong `src/app.js` để điều phối `cmd === 'borrow'` sang `cmdBorrow(args)`.
4. Chạy các lệnh kiểm bên dưới và dừng lại để người làm tự đọc diff.

- Run: `node scripts/try.js borrow S03 BD05`
  Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0
- Run: `node scripts/try.js borrow s03 bd05`
  Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0
- Run: `node scripts/try.js borrow S03 BD05 + books`
  Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0
- Run: `node scripts/try.js borrow S01`
  Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1
- Run: `node scripts/try.js borrow s99 BD01`
  Expected: `Không có sách s99`, mã thoát 1
- Run: `node scripts/try.js borrow S01 BD09`
  Expected: `Không có bạn đọc BD09`, mã thoát 1

---

### Task 3: Bổ sung ba quy định kiểm lỗi khi mượn sách

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/commands.js`

**Interfaces:**
- Consumes: `today`, `daysBetween` (`src/dates.js`); `availableCopies` (Task 1); `cmdBorrow` (Task 2)
- Produces: `isOverdueLoan`, `hasOverdueLoan`, `countActiveLoans` (`src/helpers.js`)

**Các bước:**
1. Bổ sung ba hàm kiểm tra vào `src/helpers.js`:
   - `isOverdueLoan(loan, currentDate)`: trả `true` khi `loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0` (phiếu hạn trả đúng hôm nay trả `false`).
   - `hasOverdueLoan(readerCode, loans, currentDate)`: trả `true` nếu tồn tại phiếu của `readerCode` thỏa `isOverdueLoan`.
   - `countActiveLoans(readerCode, loans)`: đếm số phiếu có `loan.reader === readerCode && loan.return_date === null`.
2. Cập nhật `cmdBorrow` trong `src/commands.js`, chèn thêm kiểm tra theo đúng thứ tự 4 → 5 → 6 của `docs/contract.md` trước khi ghi `loans.json`:
   - Bước 4 (quá hạn): nếu `hasOverdueLoan(reader.code, loans, borrowDate)` → trả `{ code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] }`.
   - Bước 5 (đủ 3 cuốn): nếu `countActiveLoans(reader.code, loans) >= 3` → trả `{ code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] }`.
   - Bước 6 (hết bản): nếu `availableCopies(book, loans) <= 0` → trả `{ code: 1, errors: [`Sách ${book.code} đã hết bản`] }`.
   - Đảm bảo không gọi `writeData` khi gặp bất kỳ lỗi nào.
3. Chạy các lệnh kiểm bên dưới và dừng lại để người làm tự đọc diff.

- Run: `node scripts/try.js borrow S05 BD04`
  Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1
- Run: `node scripts/try.js borrow S03 BD03`
  Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1
- Run: `node scripts/try.js borrow S02 BD05`
  Expected: `Sách S02 đã hết bản`, mã thoát 1
- Run: `node scripts/try.js borrow S02 BD04`
  Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1
- Run: `node scripts/try.js borrow S02 BD05 + books`
  Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0

---

### Task 4: Cài đặt lệnh return trả sách và tính ngày trễ

**Files:**
- Modify: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`); `today`, `daysBetween`, `formatDate` (`src/dates.js`); `normalizeCode` (Task 1); `findByCode` (Task 2)
- Produces: `cmdReturn` (`src/commands.js`)

**Các bước:**
1. Bổ sung `cmdReturn(args)` vào `src/commands.js`:
   - Lấy `rawCode = String(args[0] || '').trim()`.
   - Kiểm tra bước 1: nếu thiếu `rawCode` → trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Đọc `loans` qua `readData` và tìm phiếu bằng `findByCode(loans, rawCode)`.
   - Kiểm tra bước 2: không tìm thấy → trả `{ code: 1, errors: [`Không có phiếu ${rawCode}`] }`.
   - Kiểm tra bước 3: nếu `loan.return_date !== null` → trả `{ code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] }`.
   - Gán `loan.return_date = today()`, lưu lại bằng `writeData('loans', loans)`.
   - Tính `lateDays = daysBetween(loan.due_date, loan.return_date)`; nếu `lateDays > 0` in kèm ` (trễ ${lateDays} ngày)`, ngược lại không in phần trễ. Trả `{ code: 0, lines: [...] }`.
2. Cập nhật `run(params)` trong `src/app.js` để điều phối `cmd === 'return'` sang `cmdReturn(args)`.
3. Chạy các lệnh kiểm bên dưới và dừng lại để người làm tự đọc diff.

- Run: `node scripts/try.js return PM004`
  Expected: `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0
- Run: `node scripts/try.js return pm008`
  Expected: `Đã trả phiếu PM008: S01 của BD05`, mã thoát 0
- Run: `node scripts/try.js return PM003`
  Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0
- Run: `node scripts/try.js return`
  Expected: `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát 1
- Run: `node scripts/try.js return pm999`
  Expected: `Không có phiếu pm999`, mã thoát 1
- Run: `node scripts/try.js return PM001`
  Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1
- Run: `node scripts/try.js return PM003 + borrow S05 BD04`
  Expected: `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027`, mã thoát 0

---

### Task 5: Cài đặt lệnh overdue liệt kê phiếu quá hạn

**Files:**
- Modify: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`); `today`, `daysBetween`, `formatDate` (`src/dates.js`); `isOverdueLoan` (Task 3)
- Produces: `cmdOverdue` (`src/commands.js`)

**Các bước:**
1. Bổ sung `cmdOverdue()` vào `src/commands.js`:
   - Đọc `loans` qua `readData` và lấy `current = today()`.
   - Lọc các phiếu thỏa `isOverdueLoan(loan, current)`.
   - Nếu danh sách rỗng → trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Sắp xếp tăng dần theo `due_date`, cùng `due_date` thì tăng dần theo `code`.
   - Định dạng mỗi dòng `<code > | <book> | <reader> | hạn <formatDate(due_date)> | trễ <daysBetween(due_date, current)> ngày`, trả `{ code: 0, lines }`.
2. Cập nhật `run(params)` trong `src/app.js` để điều phối `cmd === 'overdue'` sang `cmdOverdue()`.
3. Chạy các lệnh kiểm bên dưới cùng `npm test` và dừng lại để người làm tự đọc diff.

- Run: `node scripts/try.js overdue`
  Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
  Expected: `Không có phiếu quá hạn`, mã thoát 0
- Run: `npm test`
  Expected: 18/18 ca test hợp đồng pass (0 fail)

---

### Task 6: Cài đặt lệnh search tìm sách không dấu và cập nhật AGENTS.md

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/commands.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `readData` (`src/store.js`); `formatBookLine` (Task 1)
- Produces: `stripAccents` (`src/helpers.js`); `cmdSearch` (`src/commands.js`)

**Các bước:**
1. Bổ sung `stripAccents(text)` vào `src/helpers.js`: chuẩn hóa Unicode NFD, loại bỏ dấu kết hợp (`[\u0300-\u036f]`), đổi `đ`/`Đ` thành `d`, chuyển chữ thường và bỏ khoảng trắng hai đầu.
2. Bổ sung `cmdSearch(args)` vào `src/commands.js`:
   - Ghép `rawQuery = args.join(' ').trim()`. Nếu rỗng → trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Chuẩn hóa `query = stripAccents(rawQuery)`.
   - Đọc `books` và `loans` qua `readData`; giữ các sách có `stripAccents(book.name).includes(query)` hoặc `stripAccents(book.author).includes(query)`, giữ nguyên thứ tự trong `books.json`.
   - Nếu không có sách nào khớp → trả `{ code: 0, lines: [`Không tìm thấy sách với từ khóa "${rawQuery}"`] }`.
   - Nếu có → ánh xạ từng sách qua `formatBookLine(book, loans)`, trả `{ code: 0, lines }`.
3. Cập nhật `src/app.js`: thêm dòng `  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả (không dấu)` vào mảng `USAGE` và điều phối `cmd === 'search'` sang `cmdSearch(args)`.
4. Cập nhật mục `## Lệnh` trong `AGENTS.md`: bổ sung ví dụ chạy `node scripts/try.js search mang` (giữ tổng số dòng có chữ của `AGENTS.md` dưới 60 dòng).
5. Chạy các lệnh kiểm bên dưới cùng `npm test` và dừng lại để người làm tự đọc diff.

- Run: `node scripts/try.js search mang`
  Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0
- Run: `node scripts/try.js search hung`
  Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0
- Run: `node scripts/try.js search du lieu`
  Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, mã thoát 0
- Run: `node scripts/try.js search do`
  Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, mã thoát 0
- Run: `node scripts/try.js search python`
  Expected: `Không tìm thấy sách với từ khóa "python"`, mã thoát 0
- Run: `node scripts/try.js search`
  Expected: `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1
- Run: `npm test`
  Expected: 18/18 ca test hợp đồng pass (0 fail)
