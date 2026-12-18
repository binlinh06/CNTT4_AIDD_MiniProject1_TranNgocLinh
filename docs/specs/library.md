# Spec: Ứng dụng quản lý thư viện câu lạc bộ Đọc sách (library)

Người duyệt: Trần Ngọc Linh · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn có chương trình dòng lệnh quản lý mượn trả sách, theo dõi phiếu quá hạn theo đúng quy định của câu lạc bộ và tra cứu nhanh sách theo tên hoặc tác giả không cần gõ dấu, để không phải dò sổ tay từng dòng và trả lời ngay cho các bạn sách nào còn hay đã hết bản.

## Các cách đã cân nhắc

- **Cách 1 (Đã chọn) — Thêm lệnh riêng `search <từ khóa>`:** tìm chuỗi con trong tên sách hoặc tên tác giả (chuẩn hóa chữ thường và bỏ dấu tiếng Việt, kể cả đ/Đ), in kết quả theo đúng định dạng của lệnh `books` (`<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`) theo thứ tự trong `books.json`. Cách này giữ nguyên hoàn toàn hợp đồng lệnh `books`, chị Ngọc chỉ cần gõ một từ khóa là thấy ngay sách còn hay hết bản.
- **Cách 2 (Không chọn) — Thêm tham số lọc vào lệnh `books <từ khóa>`:** dễ làm lẫn giữa hợp đồng gốc `books` và phần mở rộng, kém rõ ràng khi đọc khối hướng dẫn sử dụng.
- **Cách 3 (Không chọn) — Tách riêng lệnh tìm theo tên và tìm theo tác giả (`search-name`, `search-author`):** tăng thao tác cho chị Ngọc vì các bạn nhắn hỏi lẫn cả chủ đề lẫn tên thầy/tác giả.

## Tiêu chí chấp nhận

### Lệnh hợp đồng: `books`
1. `node scripts/try.js books` → in đủ 8 đầu sách theo thứ tự dữ liệu, gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.

### Lệnh hợp đồng: `borrow`
2. `node scripts/try.js borrow S03 BD05` → tạo phiếu mới cho bạn đọc có phiếu hạn đúng hôm nay chưa quá hạn, in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. `node scripts/try.js borrow s03 bd05` → chấp nhận mã viết thường, kết quả in mã viết hoa như trong dữ liệu `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
4. `node scripts/try.js borrow S03 BD05 + books` → lưu phiếu mới vào bản sao dữ liệu và giảm số bản còn của sách vừa mượn, in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
5. `node scripts/try.js borrow S01` → thiếu mã bạn đọc, báo lỗi `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
6. `node scripts/try.js borrow s99 BD01` → sách không tồn tại, báo lỗi giữ đúng chữ người dùng gõ `Không có sách s99` → mã thoát 1.
7. `node scripts/try.js borrow S01 BD09` → bạn đọc không tồn tại, báo lỗi `Không có bạn đọc BD09` → mã thoát 1.
8. `node scripts/try.js borrow S05 BD04` → bạn đọc đang có phiếu quá hạn, báo lỗi `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
9. `node scripts/try.js borrow S03 BD03` → bạn đọc đang giữ 3 cuốn chưa trả, báo lỗi `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
10. `node scripts/try.js borrow S02 BD05` → sách đã hết bản, báo lỗi `Sách S02 đã hết bản` → mã thoát 1.
11. `node scripts/try.js borrow S02 BD04` → kiểm lỗi theo đúng thứ tự ưu tiên quá hạn trước sách hết bản, báo lỗi `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
12. `node scripts/try.js borrow S02 BD05 + books` → khi báo lỗi thì dữ liệu giữ nguyên, lệnh sau vẫn in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.

### Lệnh hợp đồng: `return`
13. `node scripts/try.js return PM004` → trả sách trước hạn, in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
14. `node scripts/try.js return pm008` → chấp nhận mã phiếu viết thường và trả đúng ngày đến hạn không tính trễ, in `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
15. `node scripts/try.js return PM003` → trả sách quá hạn, in kèm số ngày trễ `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
16. `node scripts/try.js return` → thiếu mã phiếu, báo lỗi `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
17. `node scripts/try.js return pm999` → không có phiếu, báo lỗi giữ đúng chữ người dùng gõ `Không có phiếu pm999` → mã thoát 1.
18. `node scripts/try.js return PM001` → phiếu đã trả từ trước, báo lỗi `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
19. `node scripts/try.js return PM003 + borrow S05 BD04` → trả xong phiếu quá hạn thì bạn đọc được mượn sách mới, in `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027` → mã thoát 0.

### Lệnh hợp đồng: `overdue` và lệnh không hợp lệ
20. `node scripts/try.js overdue` → liệt kê phiếu quá hạn sắp xếp hạn sớm trước và không gồm phiếu hạn đúng hôm nay, in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
21. `node scripts/try.js return PM003 + return PM009 + overdue` → khi mọi phiếu quá hạn đã được trả, in `Không có phiếu quá hạn` → mã thoát 0.
22. `node scripts/try.js delete-all` → lệnh không có trong chương trình, in khối hướng dẫn có dòng đầu `Cách dùng:` → mã thoát 1.

### Lệnh mở: `search <từ khóa>`
23. `node scripts/try.js search mang` → tìm theo tên sách không dấu chữ thường kèm số bản còn, in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
24. `node scripts/try.js search hung` → tìm theo tên tác giả không dấu chữ thường, in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
25. `node scripts/try.js search du lieu` → tìm cụm nhiều từ không dấu, in đủ sách hết bản lẫn còn bản là `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
26. `node scripts/try.js search do` → chuẩn hóa chữ đ không dấu khi tìm theo tên tác giả, in `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.
27. `node scripts/try.js search python` → không có sách nào khớp từ khóa, in `Không tìm thấy sách với từ khóa "python"` → mã thoát 0.
28. `node scripts/try.js search` → thiếu từ khóa tìm kiếm, báo lỗi `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không có lệnh thêm sách mới, sửa tên sách hoặc xóa sách (chị Ngọc tự cập nhật tệp `data/books.json`).
- Không hỗ trợ phân trang, sắp xếp tùy chỉnh hoặc tìm kiếm gần đúng (sai chính tả) cho lệnh `search`.
- Không có lệnh quản lý danh sách bạn đọc (thêm, sửa, xóa bạn đọc) và không tính tiền phạt trả trễ.
- Không xây dựng giao diện web, giao diện đồ họa hay gửi thông báo nhắc hạn tự động.
- Không sửa đổi tệp dữ liệu gốc trong `data/` khi chạy kiểm thử; không xử lý việc gia hạn phiếu mượn.
