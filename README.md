# Kanban

Ứng dụng quản lý công việc theo mô hình Kanban, xây dựng bằng React 19,
TypeScript và Supabase. Project kết hợp kéo thả bằng dnd-kit, fractional-indexing, cập nhật giao diện
ngay khi thao tác, đồng bộ board theo thời gian thực và tối ưu hiển thị danh sách
card bằng kỹ thuật virtualization.

##Tài khoản test
`username/password: user01@demo.com/123456`
`username/password: user02@demo.com/123456`

Mã nguồn được tổ chức theo feature base architecture, gồm các hàm API, hooks, components, types và
reducers.

```text
src/
  app/          Định tuyến, loaders và providers
  components/   Các thành phần giao diện dùng chung
  features/     Board, card, kéo thả, xác thực, realtime và các tính năng liên quan
  hooks/        Các hook dùng lại cho cập nhật dữ liệu và chỉnh sửa
  lib/          Supabase client, query client, xử lý lỗi, giao diện và tiện ích
  mocks/        API giả lập và dữ liệu demo dành cho môi trường phát triển
  stores/       Trạng thái giao diện dùng chung
  types/        Kiểu dữ liệu database Supabase
supabase/
  migrations/   Schema, ràng buộc, RLS, hàm và trigger database
  seed.sql      Dữ liệu mẫu cục bộ
```

Công nghệ sử dụng

| Thành phần                             | Công nghệ                                            |
| -------------------------------------- | ---------------------------------------------------- |
| Frontend                               | React 19, TypeScript, Vite, React Router             |
| Dữ liệu server và trạng thái giao diện | TanStack Query, Zustand                              |
| Kéo thả và lưu thứ tự                  | dnd-kit, fractional-indexing                         |
| Tối ưu render                          | TanStack Virtual                                     |
| Backend                                | Supabase Auth, PostgreSQL, Realtime, RLS             |
| Giao diện                              | Tailwind CSS, Radix UI, Lucide, cmdk                 |
| Soạn thảo văn bản có định dạng         | Tiptap                                               |
| Biểu mẫu và kiểm tra đầu vào           | React Hook Form, Zod                                 |
| Demo cục bộ                            | MSW, localStorage                                    |
| Chất lượng mã nguồn và CI              | ESLint, Prettier, Husky, lint-staged, GitHub Actions |

### Tổng hợp các tối ưu

| Phần tối ưu              | Cách triển khai                                                                                | Lợi ích                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Hiển thị nhiều card**  | TanStack Virtual chỉ render card trong vùng nhìn thấy và một ít card dự phòng.                 | Giảm số phần tử DOM và công việc render.               |
| **Tra cứu dữ liệu card** | Dùng `Map` để gom nhãn, người phụ trách và tiến độ checklist theo ID card.                     | Giảm việc duyệt lại dữ liệu cho từng card.             |
| **Giảm tính toán lặp**   | Dùng `useMemo` cho bộ lọc, dữ liệu hiển thị và bảng tra cứu.                                   | Tái sử dụng kết quả khi đầu vào chưa thay đổi.         |
| **Cache dữ liệu API**    | TanStack Query quản lý cache; chi tiết board có `staleTime` 30 giây; loaders dùng chung cache. | Hạn chế tải lại dữ liệu còn mới.                       |
| **Gom truy vấn**         | Lấy board, cột, card và dữ liệu liên quan bằng truy vấn lồng; lấy hồ sơ thành viên theo nhóm.  | Giảm việc gọi API riêng cho từng card hoặc thành viên. |
| **Tải mã khi cần**       | Lazy loading các trang và trình soạn thảo Tiptap.                                              | Giảm lượng JavaScript phải tải ban đầu.                |
| **Lưu thứ tự kéo thả**   | Fractional indexing thường chỉ cập nhật bản ghi được di chuyển.                                | Giảm số bản ghi cần ghi vào database.                  |
| **Xử lý realtime**       | Gom sự kiện trong khoảng 50 ms trước khi cập nhật cache.                                       | Giảm các đợt cập nhật giao diện liên tiếp.             |
| **Phản hồi thao tác**    | Optimistic updates và khôi phục khi lỗi.                                                       | Người dùng thấy kết quả ngay trong lúc chờ API.        |
