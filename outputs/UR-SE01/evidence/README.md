# Minh chứng User Review – SE_01

Phiên bản đối chiếu: HEAD 399bdad, thư mục dự án được cung cấp. Các thay đổi sẵn có trong README.md và package.json được giữ nguyên.

| Ca | Dữ liệu và thao tác | Kết quả mong đợi | Kết quả quan sát |
|---|---|---|---|
| TC-UR-01 | Ngày địa phương 02/01/2030, đặt ngày 09/01 | Chấp nhận ngày +7 | PASS, checkDate chấp nhận |
| TC-UR-02 | Đơn CONFIRMED, check-in tại start | IN_USE | PASS |
| TC-UR-03 | Đơn CONFIRMED, check-in tại start trừ 1 giây | INVALID_TIME | PASS |
| TC-UR-04 | Đơn CONFIRMED, check-in tại start cộng 15 phút | INVALID_STATE | PASS |
| TC-UR-05 | Render thẻ phòng đã có đơn, hasOwnBooking=true | Không khẳng định đơn ở phòng khác | FAIL, thẻ vẫn hiển thị “ở một phòng khác” |
| TC-UR-06 | Đếm route trong pages và đối chiếu docs/ui/README.md | Số route và danh sách lịch khớp | FAIL, registry 14 route, tài liệu ghi 13 |

Chạy lại từ thư mục dự án bằng `node outputs/UR-SE01/evidence/ur-tests.mjs`. Kết quả được in ra màn hình. Ca 01–04 kiểm trực tiếp hàm nghiệp vụ với thời gian cố định. Ca 05 render React với dữ liệu giả lập, đối chiếu thêm SQL readSeatSummary. Ca 06 kiểm mã và tài liệu. Các ca này chưa thay thế nghiệm thu toàn luồng qua trình duyệt và PostgreSQL.

Các tệp review-npm-test.txt và review-build.txt ghi kết quả chạy npm test và npm run build. Có 6 test bị skip do thiếu cấu hình DB thử nghiệm. retest-bugs.txt ghi kết quả chạy lại bộ check-in/out, gồm kiểm lifecycle của job và thông báo INVALID_TIME liên quan BUG-002, BUG-013.

Finding về gia hạn và Sprint 2 được xác định bằng cách đối chiếu tài liệu với mã hoặc checklist. Phản hồi của nhóm phát triển đang chờ.
