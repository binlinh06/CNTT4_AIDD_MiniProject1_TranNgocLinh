# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): library
Bản Antigravity: Antigravity IDE
Mô hình agent đã dùng: Gemini 4 Neon (XHigh)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi nguyên văn lời giao mở hỏi đáp đề library | Đọc `docs/contract.md`, `AGENTS.md`, `data/*.json`. Hỏi: Lệnh tìm sách nên tìm theo những trường nào (A: tên sách và tên tác giả — khuyên dùng, B: chỉ tên sách, C: thêm mã sách)? | Tìm theo cả tên sách và tên tác giả |
| 2 | Brainstorm | Chọn tìm theo tên sách và tác giả, chỉ cần gõ một từ khóa ngắn | Hỏi: So khớp từ khóa có cần bỏ dấu tiếng Việt (kể cả đ/Đ) và không phân biệt hoa thường không (A: không dấu và không phân biệt hoa thường — khuyên dùng, B: phân biệt dấu)? | Tìm chuỗi con không dấu (kể cả đ/Đ), không phân biệt hoa thường |
| 3 | Brainstorm | Chọn không dấu, không phân biệt hoa thường và phải hiện số bản còn | Hỏi: Kết quả tìm kiếm nên in theo định dạng nào và có cần phân trang/sắp xếp không (A: dùng đúng định dạng lệnh `books` theo thứ tự `books.json`, không phân trang — khuyên dùng, B: tách cột còn/hết và sắp xếp theo tên)? | In theo định dạng lệnh `books` (`còn X/Y`), giữ nguyên thứ tự dữ liệu, không phân trang |
| 4 | Brainstorm | Chọn định dạng `books`, không phân trang; thêm/sửa sách để ngoài phạm vi | Nêu 3 cách làm (`search <từ khóa>` khuyên dùng, `books <từ khóa>`, tách 2 lệnh), trình bày thiết kế đầy đủ cho 4 lệnh hợp đồng và `search`, hỏi: "Điều gì sai hoặc còn thiếu?" | Chốt lệnh mới `search <từ khóa>`, không khớp in `Không tìm thấy sách với từ khóa "<từ khóa>"` (mã thoát 0), thiếu từ khóa báo `Cách dùng` (mã thoát 1) |
| 5 | Brainstorm | Xác nhận thiết kế đúng, yêu cầu ghi spec vào `docs/specs/library.md` | Tạo tệp `docs/specs/library.md` với trạng thái chờ duyệt, đủ 3 mục User story, Tiêu chí chấp nhận, Ngoài phạm vi rồi dừng | Dừng hội thoại brainstorm, kiểm tra `git status --short` chỉ có tệp spec mới để tự duyệt |
| 6 | Plan | Gửi nguyên văn lời giao lập plan trong hội thoại mới | Đọc `docs/specs/library.md`, `docs/contract.md`, `AGENTS.md`; tạo `docs/plans/library.md` gồm 6 task nhỏ có đủ Files, Interfaces, Run/Expected rồi dừng | Dừng hội thoại plan, kiểm tra `git status --short` chỉ có tệp plan mới để tự duyệt |
| 7 | Task 1 | Gửi lời giao làm Task 1 trong hội thoại mới | Tạo `src/helpers.js`, `src/commands.js`, sửa `src/app.js`; chạy `node scripts/try.js books` (8 dòng, mã thoát 0) và `node scripts/try.js delete-all` (`Cách dùng:`, mã thoát 1) | Đạt Task 1, tự kiểm tra diff và commit |
| 8 | Task 2 | Gửi lời giao làm Task 2 trong hội thoại mới | Thêm `findByCode`, `nextLoanCode`, `cmdBorrow` cơ bản; chạy 6 lệnh kiểm nhưng `borrow s99 BD01` in `Không có sách S99` thay vì giữ chữ thường `s99` | Gửi lượt `Còn lỗi:` yêu cầu giữ đúng chữ người dùng gõ trong câu lỗi `Không có ...` |
| 9 | Task 2 | Gửi lượt `Còn lỗi:` nêu bằng chứng lệnh `borrow s99 BD01` sai chữ hoa | Sửa `cmdBorrow` dùng `rawBook`/`rawReader` đã bỏ khoảng trắng hai đầu cho câu lỗi `Không có ...`; chạy lại 6 lệnh kiểm đều khớp Expected | Đạt Task 2 sau khi sửa, tự kiểm tra diff và commit |
| 10 | Task 3 | Gửi lời giao làm Task 3 trong hội thoại mới | Bổ sung `isOverdueLoan`, `hasOverdueLoan`, `countActiveLoans` và 3 quy định kiểm lỗi vào `cmdBorrow`; chạy 5 lệnh kiểm quá hạn, 3 cuốn, hết bản và thứ tự ưu tiên đều khớp | Đạt Task 3, tự kiểm tra diff và commit |
| 11 | Task 4 | Gửi lời giao làm Task 4 trong hội thoại mới | Cài `cmdReturn` và nối lệnh `return` trong `src/app.js`; chạy 7 lệnh kiểm trả đúng hạn, đúng ngày đến hạn `pm008`, trễ 8 ngày `PM003`, 3 lỗi và chuỗi trả rồi mượn lại đều khớp | Đạt Task 4, tự kiểm tra diff và commit |
| 12 | Task 5 | Gửi lời giao làm Task 5 trong hội thoại mới | Cài `cmdOverdue` và nối lệnh `overdue` trong `src/app.js`; chạy `overdue`, chuỗi trả hết phiếu quá hạn và `npm test` đạt 18/18 ca | Đạt Task 5, tự kiểm tra diff và commit |
| 13 | Task 6 | Gửi lời giao làm Task 6 trong hội thoại mới | Thêm `stripAccents`, `cmdSearch`, cập nhật `USAGE` trong `src/app.js` và thêm ví dụ `search mang` vào `AGENTS.md`; chạy 6 lệnh `search` và `npm test` đạt 18/18 ca | Đạt Task 6, tự kiểm tra diff và commit |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Dòng đầu tệp (Người duyệt, Trạng thái) | Sửa | Cập nhật thành `Người duyệt: Trần Ngọc Linh · Trạng thái: đã duyệt` sau khi rà soát toàn bộ spec theo `docs/contract.md`. |
| 2 | Spec | Tiêu chí 2, 14 và 20 (phiếu hạn đúng hôm nay `PM008`) | Sửa | Đối chiếu `data/loans.json` (`PM008` hạn `2026-12-18`) và quy định 4 trong `docs/contract.md`: hạn đúng hôm nay chưa quá hạn, nên bổ sung tiêu chí kiểm `borrow S03 BD05`, `return pm008` không trễ và `overdue` không liệt kê `PM008`. |
| 3 | Spec | Tiêu chí 3, 6 và 17 (mã viết thường) | Sửa | Đối chiếu `docs/contract.md` mục 1: làm rõ mã tồn tại viết thường (`s03`, `bd05`, `pm008`) in mã viết hoa từ dữ liệu, còn mã không có (`s99`, `pm999`) in đúng chữ người dùng gõ. |
| 4 | Spec | Tiêu chí 11 và 12 (thứ tự kiểm lỗi và giữ nguyên dữ liệu) | Sửa | Bổ sung `node scripts/try.js borrow S02 BD04` kiểm ưu tiên lỗi quá hạn trước sách hết bản (mục 3.2 hợp đồng) và `borrow S02 BD05 + books` xác nhận báo lỗi không đổi `loans.json`. |
| 5 | Spec | Tiêu chí 23–28 (lệnh `search`) và Ngoài phạm vi | Giữ | Khớp tin nhắn thêm của chị Ngọc (tìm không dấu, kể cả chữ `đ`, hiện ngay số bản còn/hết như lệnh `books`, không thêm/sửa sách, không phân trang). |
| 6 | Plan | Cách chia Task 2 và Task 3 cho lệnh `borrow` | Giữ | Tách rõ tạo phiếu cơ bản (Task 2) và 3 quy định kiểm lỗi mượn (Task 3), giữ khối lượng mã đều giữa các task và kiểm được thứ tự ưu tiên lỗi độc lập. |
| 7 | Plan | Mục Run/Expected của Task 4 và Interfaces của các task | Sửa | Bổ sung đủ lệnh kiểm `return pm008` và `return PM003 + borrow S05 BD04` để phủ 100% 28 tiêu chí spec; xác nhận mọi `Consumes` chỉ dùng hàm của repo gốc hoặc task đứng trước. |
| 8 | Plan | Task 6 (cập nhật `AGENTS.md` và ràng buộc) | Giữ | Có bước thêm ví dụ `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`, không có bước `git commit`, `npm install` hay sửa `data/`. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `7d017c9` | Agent | `node scripts/try.js books`; `node scripts/try.js delete-all` | In đủ 8 sách đúng số bản còn (mã thoát 0); lệnh lạ in `Cách dùng:` (mã thoát 1) | Giữ | Đọc `git diff` và `git status --short`: tạo `src/helpers.js`, `src/commands.js`, sửa `src/app.js`, không đụng `data/`. |
| Task 2 | `4de4585` | Agent | `node scripts/try.js borrow S03 BD05`; `node scripts/try.js borrow s03 bd05`; `node scripts/try.js borrow S03 BD05 + books`; `node scripts/try.js borrow S01`; `node scripts/try.js borrow s99 BD01`; `node scripts/try.js borrow S01 BD09` | Tạo `PM010` hạn `01/01/2027`, giảm `S03` còn `1/3`, `s99` in đúng `Không có sách s99` (mã thoát 1) | Sửa | Gửi lượt `Còn lỗi:` sửa câu lỗi `Không có sách/bạn đọc` giữ nguyên chuỗi người dùng gõ thay vì viết hoa; đọc diff sau sửa đạt chuẩn hợp đồng. |
| Task 3 | `5df57c1` | Agent | `node scripts/try.js borrow S05 BD04`; `node scripts/try.js borrow S03 BD03`; `node scripts/try.js borrow S02 BD05`; `node scripts/try.js borrow S02 BD04`; `node scripts/try.js borrow S02 BD05 + books` | Đủ 3 câu lỗi đúng từng chữ, `S02 BD04` báo quá hạn trước hết bản, dữ liệu giữ nguyên khi báo lỗi | Giữ | Đọc diff `src/helpers.js` và `src/commands.js`: thứ tự kiểm lỗi đúng 4 → 5 → 6 trước `writeData`, dùng `daysBetween` từ `src/dates.js`. |
| Task 4 | `d74ddb8` | Agent | `node scripts/try.js return PM004`; `node scripts/try.js return pm008`; `node scripts/try.js return PM003`; `node scripts/try.js return`; `node scripts/try.js return pm999`; `node scripts/try.js return PM001`; `node scripts/try.js return PM003 + borrow S05 BD04` | Trả trước hạn/đúng hạn không ghi trễ, `PM003` ghi `(trễ 8 ngày)`, đủ 3 lỗi, trả xong `BD04` mượn lại được `PM010` | Giữ | Đọc diff `src/commands.js` và `src/app.js`: đúng phạm vi Task 4, câu in và mã thoát khớp `docs/contract.md`. |
| Task 5 | `1e1938d` | Agent | `node scripts/try.js overdue`; `node scripts/try.js return PM003 + return PM009 + overdue`; `npm test` | In `PM003` (trễ 8 ngày) trước `PM009` (trễ 3 ngày); trả hết in `Không có phiếu quá hạn`; `npm test` đạt 18/18 ca | Giữ | Đọc diff `src/commands.js` và `src/app.js`: sắp xếp theo `due_date` rồi `code`, tái sử dụng `isOverdueLoan`, toàn bộ test hợp đồng qua. |
| Task 6 | `89f89cf` | Agent | `node scripts/try.js search mang`; `node scripts/try.js search hung`; `node scripts/try.js search du lieu`; `node scripts/try.js search do`; `node scripts/try.js search python`; `node scripts/try.js search`; `npm test` | Đủ 6 tiêu chí `search` đạt (kể cả `đ/Đ` và cụm nhiều từ), `npm test` 18/18 ca; thử thêm `TODAY=2026-12-23` với `overdue` in đủ 4 phiếu | Giữ | Đọc diff 4 tệp (`src/helpers.js`, `src/commands.js`, `src/app.js`, `AGENTS.md`): cập nhật `USAGE` và `AGENTS.md` (34 dòng), `data/` nguyên vẹn. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2
Chọn phương án A: tìm theo cả tên sách và tên tác giả, vì các bạn hay hỏi cả chủ đề lẫn tên thầy như thầy Hùng. Chị chỉ cần gõ một từ khóa ngắn là ra.

### Lượt 3
Chọn phương án A: so khớp không phân biệt dấu tiếng Việt (kể cả chữ đ/Đ) và không phân biệt chữ hoa thường, vì nhiều bạn nhắn gõ không dấu, chữ thường. Kết quả cần cho biết luôn sách còn bản hay hết.

### Lượt 4
Chọn phương án A: giữ đúng định dạng lệnh books theo thứ tự trong books.json để nhìn ngay còn hay hết bản, không phân trang hay sắp xếp cầu kỳ. Thêm hay sửa sách thì chị tự sửa tệp, chưa cần lệnh.

### Lượt 5
Đúng rồi, chọn cách 1 dùng lệnh riêng search, thiết kế đủ và không thiếu gì. Ghi spec vào docs/specs/library.md đi.

### Lượt 6
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.

### Lượt 7
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 8
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9
Còn lỗi: chạy `node scripts/try.js borrow s99 BD01` in `Không có sách S99`, nhưng docs/contract.md mục 1 quy định câu lỗi "Không có ..." phải in lại đúng chữ người dùng gõ (đã bỏ khoảng trắng hai đầu) là `Không có sách s99`. Sửa đúng chỗ đó, chạy lại lệnh kiểm, không làm thêm việc khác.

### Lượt 10
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 11
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 12
Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 13
Làm Task 6 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
