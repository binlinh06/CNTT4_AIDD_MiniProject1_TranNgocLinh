# Quy ước làm việc cho repo library

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Thử xem danh sách sách (bản sao dữ liệu, hôm nay 18/12/2026): `node scripts/try.js books`
- Thử mượn sách hợp lệ: `node scripts/try.js borrow S03 BD05`
- Thử mượn sách rồi xem lại danh sách: `node scripts/try.js borrow S03 BD05 + books`
- Thử trả sách: `node scripts/try.js return PM004`
- Thử xem các phiếu quá hạn: `node scripts/try.js overdue`
- Thử tìm sách theo từ khóa không dấu: `node scripts/try.js search mang`

## Cấu trúc thư mục
- `src/app.js`: điểm vào chương trình dòng lệnh (`node src/app.js <lệnh> [tham số]`), xuất `{ run, USAGE }`.
- `src/store.js`: cung cấp `readData` và `writeData`, tự động đọc ghi theo biến môi trường `APP_DATA` khi có.
- `src/dates.js`: cung cấp `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday` tính theo UTC.
- `data/`: dữ liệu thật của thư viện (`data/books.json`, `data/readers.json`, `data/loans.json`).
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: chạy lệnh thử trên bản sao của `data/` với `TODAY=2026-12-18`, không đổi dữ liệu thật.
- `test/contract.test.js`: bộ 18 ca test hợp đồng gốc của đề.

## Quy ước code
- Dùng Node.js thuần (18+), chuẩn CommonJS (`require` / `module.exports`), không dùng gói ngoài.
- Luôn đọc và ghi dữ liệu JSON qua `readData` và `writeData` của `src/store.js`, không đọc ghi trực tiếp `data/`.
- Luôn lấy ngày hiện tại qua `today()` và tính toán ngày bằng `src/dates.js`, không gọi `new Date()` trực tiếp cho ngày hôm nay.
- Lệnh thành công in qua `console.log` và mã thoát `0`; lỗi người dùng in đúng một câu qua `console.error`, không in `console.log`, mã thoát `1` và không đổi dữ liệu.
- Câu in ra, câu lỗi và thứ tự kiểm lỗi phải đúng từng chữ theo `docs/contract.md`; mã nhập vào bỏ khoảng trắng hai đầu và không phân biệt hoa thường, câu in kết quả dùng mã viết hoa từ dữ liệu còn lỗi "Không có ..." giữ đúng chuỗi người dùng gõ (đã bỏ khoảng trắng hai đầu).
- Khi thêm lệnh mới, thêm một dòng mô tả vào mảng `USAGE` trong `src/app.js`.

## Không được làm
- Không sửa tay các tệp trong `data/`; luôn dùng `node scripts/try.js ...` để chạy thử lệnh ghi dữ liệu.
- Không sửa `test/contract.test.js` và `docs/contract.md`.
- Không cài gói npm (`npm install`), không sửa `package.json` và `scripts/try.js`.
- Không tự chạy `git add` hoặc `git commit`; dừng lại sau mỗi bước để người làm tự kiểm tra `git diff` và commit.
- Không sửa tệp spec đã duyệt khi đang làm các task cài đặt mã.
