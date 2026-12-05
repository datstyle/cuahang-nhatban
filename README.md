# Japan Shop — Cửa hàng Nhật Bản

Japan Shop là website thương mại điện tử được xây dựng bằng React và TypeScript, hướng đến việc giới thiệu và mua sắm các sản phẩm Nhật Bản như manga, đồ gia dụng, đồ chơi, thời trang, thực phẩm và thiết bị điện tử.

Dự án gồm giao diện khách hàng và khu vực quản trị dành cho người bán. Sản phẩm, danh mục và tồn kho được kết nối với MockAPI; một số chức năng khác sử dụng LocalStorage để phục vụ học tập và trình diễn.

## 1. Công nghệ sử dụng

| Công nghệ | Vai trò |
| --- | --- |
| React 19 | Xây dựng giao diện theo component |
| TypeScript 6 | Kiểm tra kiểu dữ liệu và tổ chức mã nguồn |
| Vite 8 | Môi trường phát triển và đóng gói ứng dụng |
| Bootstrap 5, Bootstrap Icons, CSS | Thiết kế giao diện và biểu tượng |
| React Router DOM 7 | Điều hướng và quản lý route |
| Axios | Gửi yêu cầu HTTP đến MockAPI |
| Context API, React Hooks | Quản lý trạng thái và tái sử dụng logic |
| MockAPI | API REST cho danh mục, sản phẩm và tồn kho |
| LocalStorage | Lưu dữ liệu demo trên trình duyệt |
| ImgBB | Lưu trữ ảnh sản phẩm và ảnh đánh giá |
| MyMemory | Hỗ trợ dịch tên và mô tả sản phẩm sang tiếng Anh, tiếng Nhật |
| VietQR | Hiển thị mã QR chuyển khoản trong quy trình thanh toán demo |
| ESLint | Kiểm tra mã nguồn |

## 2. Chức năng hiện tại

### Khách hàng

- Trang chủ với banner, video, danh mục và danh sách sản phẩm.
- Tìm kiếm sản phẩm theo tên, mô tả và danh mục; hỗ trợ tìm kiếm không dấu.
- Xem chi tiết sản phẩm, hình ảnh, video, giá, tồn kho, thông tin vận chuyển và đánh giá.
- Thêm sản phẩm vào giỏ hàng, thay đổi số lượng, chọn hoặc xóa sản phẩm và tính tổng tiền.
- Mua hàng, lựa chọn hình thức vận chuyển, dịch vụ bổ sung và phương thức thanh toán COD hoặc chuyển khoản bằng QR.
- Xem đơn mua, lọc theo trạng thái, xem chi tiết, hủy đơn và đánh giá sản phẩm.
- Đăng ký, đăng nhập, đăng xuất, chỉnh sửa hồ sơ và thay đổi mật khẩu bằng dữ liệu demo.
- Quản lý địa chỉ, thông tin ngân hàng, tùy chọn thông báo và quyền riêng tư trong cài đặt.
- Chuyển đổi ngôn ngữ Việt, Anh, Nhật ở các nội dung đã được bản địa hóa.
- Tùy chỉnh âm thanh tương tác theo ba bộ: Forza Horizon, Grand Theft Auto V và Red Dead Redemption 2.
- Trò chuyện theo cửa hàng được tạo từ danh mục; lưu lịch sử hội thoại theo tài khoản trên trình duyệt.
- Giao diện thông báo với các tab lọc.
- Trang giới thiệu cửa hàng và biểu mẫu liên hệ qua email.

### Quản trị viên

- Truy cập khu vực quản trị bằng tài khoản có vai trò admin.
- Xem, tìm kiếm, lọc và cập nhật trạng thái đơn hàng.
- Quản lý danh sách sản phẩm.
- Thêm, chỉnh sửa và xóa sản phẩm.
- Cập nhật số lượng tồn kho và trạng thái hiển thị.
- Quản lý hình ảnh chính, ảnh phụ và video sản phẩm.
- Quản lý tên, giá, mô tả và thông tin sản phẩm đa ngôn ngữ.
- Hỗ trợ dịch tự động tên và mô tả khi tạo sản phẩm.
- Quản lý banner và video trang chủ.
- Lưu cấu hình media trên trình duyệt hoặc trong mã nguồn khi chạy môi trường phát triển.
- Thống kê doanh thu trong 7 ngày gần nhất.
- Thống kê trạng thái đơn hàng.
- Thống kê sản phẩm bán chạy và sản phẩm sắp hết hàng.

## 3. Cài đặt và chạy dự án

### Yêu cầu môi trường

- Node.js 22.13 trở lên, khuyến nghị Node.js 24 LTS.
- npm.
- Git.
- Visual Studio Code hoặc trình soạn thảo mã nguồn tương đương.
- Kết nối Internet để sử dụng MockAPI và các dịch vụ bên ngoài.

### Bước 1: Tải mã nguồn

```bash
git clone https://github.com/datstyle/cuahang-nhatban.git
```

Di chuyển vào thư mục dự án:

```bash
cd cuahang-nhatban
```

Nếu sử dụng file ZIP, giải nén và mở terminal tại thư mục chứa file package.json.

### Bước 2: Cài đặt thư viện

```bash
npm install
```

### Bước 3: Cấu hình biến môi trường

Tạo file `.env.local` tại thư mục gốc của dự án nếu cần sử dụng các dịch vụ bên dưới.

```dotenv
VITE_IMGBB_API_KEY=your_imgbb_api_key
VITE_MYMEMORY_EMAIL=your_email@example.com
```

| Biến môi trường | Mục đích |
| --- | --- |
| VITE_IMGBB_API_KEY | Tải hình ảnh lên dịch vụ ImgBB |
| VITE_MYMEMORY_EMAIL | Email liên hệ tùy chọn khi sử dụng dịch vụ dịch thuật MyMemory |

Thay các giá trị mẫu bằng thông tin cấu hình của bạn.

Khởi động lại Vite sau khi thay đổi biến môi trường.

Lưu ý: Không đưa khóa API thật hoặc file `.env.local` lên GitHub. Các biến bắt đầu bằng `VITE_` có thể được đọc từ mã frontend đã build, vì vậy không sử dụng chúng để lưu bí mật phía máy chủ.

### Bước 4: Khởi động ứng dụng

```bash
npm run dev
```

Truy cập website tại địa chỉ:

```text
http://localhost:5173
```

### Các lệnh hỗ trợ

| Lệnh | Chức năng |
| --- | --- |
| npm install | Cài đặt thư viện |
| npm run dev | Khởi động môi trường phát triển |
| npm run build | Kiểm tra TypeScript và đóng gói ứng dụng |
| npm run preview | Xem trước phiên bản đã build |
| npm run lint | Kiểm tra mã nguồn bằng ESLint |

## 4. Cấu trúc thư mục

```text
cuahang-nhatban/
│
├── public/
│   ├── images/
│   ├── sounds/
│   └── videos/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── account/
│   │   ├── admin/
│   │   ├── Chat/
│   │   ├── home/
│   │   ├── menu/
│   │   └── Notify/
│   │
│   ├── context/
│   ├── css/
│   ├── data/
│   ├── diagram/
│   ├── hooks/
│   ├── i18n/
│   ├── layouts/
│   │
│   ├── pages/
│   │   ├── admin/
│   │   ├── main-menu/
│   │   ├── topbar/
│   │   └── NotFoundPage.tsx
│   │
│   ├── services/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
│
├── .env.local
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── restore-mockapi.js
├── vite.config.ts
└── README.md
```

### Vai trò của các thư mục

| Thư mục | Chức năng |
| --- | --- |
| public | Lưu trữ hình ảnh, video và âm thanh tĩnh |
| assets | Tài nguyên được import trực tiếp vào mã nguồn |
| components | Các thành phần giao diện có thể tái sử dụng |
| context | Quản lý trạng thái toàn cục |
| css | Định dạng giao diện website |
| data | Lưu trữ dữ liệu cấu hình mặc định |
| diagram | Sơ đồ route và component |
| hooks | Các Custom Hook dùng chung |
| i18n | Quản lý nội dung đa ngôn ngữ |
| layouts | Bố cục giao diện khách hàng và quản trị |
| pages | Các trang chức năng |
| services | Xử lý nghiệp vụ và kết nối API |
| types | Định nghĩa kiểu dữ liệu TypeScript |
| utils | Các hàm hỗ trợ dùng chung |

## 5. Hệ thống điều hướng

### Giao diện khách hàng

| Route | Component | Chức năng |
| --- | --- | --- |
| / | HomePage.tsx | Trang chủ |
| /product-list | ProductListPage.tsx | Danh sách sản phẩm |
| /products | BuyPage.tsx | Quản lý đơn mua |
| /products/:id | ProductDetailPage.tsx | Chi tiết sản phẩm |
| /cart | CartPage.tsx | Giỏ hàng |
| /orders | OrdersPage.tsx | Danh sách đơn mua |
| /login | LoginPage.tsx | Đăng nhập |
| /register | RegisterPage.tsx | Đăng ký |
| /profile | ProfilePage.tsx | Hồ sơ cá nhân |
| /settings | SettingsPage.tsx | Cài đặt tài khoản |
| /about | AboutPage.tsx | Giới thiệu |
| /contact | ContactPage.tsx | Liên hệ |
| /feedback | ContactPage.tsx | Phản hồi |
| * | NotFoundPage.tsx | Trang lỗi 404 |

### Giao diện quản trị

| Route | Component | Chức năng |
| --- | --- | --- |
| /admin | AdminOrdersPage.tsx | Quản lý đơn hàng |
| /admin/products | AdminProductsPage.tsx | Quản lý sản phẩm |
| /admin/products/new | AdminAddProductPage.tsx | Thêm sản phẩm |
| /admin/banners | AdminBannersPage.tsx | Quản lý banner và video |
| /admin/stats | AdminStatsPage.tsx | Thống kê kinh doanh |

Toàn bộ route được khai báo trong file `src/App.tsx`.

Sơ đồ điều hướng tham khảo được lưu trong thư mục `src/diagram/`. Khi có khác biệt, sử dụng App.tsx làm nguồn chính xác.

## 6. Kiến trúc hệ thống

Dự án được tổ chức theo kiến trúc component của React, phân chia giao diện, trạng thái, xử lý nghiệp vụ và kết nối API thành các phần riêng biệt.

```mermaid
flowchart TD
    A[Người dùng] --> B[React Components và Pages]
    B --> C[Context API và Hooks]
    B --> D[Services]
    C --> D
    D --> E[Axios - MockAPI]
    D --> F[LocalStorage]
    D --> G[ImgBB và MyMemory]
    D --> H[Middleware Vite]
```

### Nguyên tắc tổ chức

- main.tsx khởi tạo React, BrowserRouter, Bootstrap và các Provider.
- App.tsx quản lý hệ thống route.
- Layouts quản lý bố cục chung.
- Pages xây dựng các trang chức năng.
- Components xây dựng các thành phần giao diện có thể tái sử dụng.
- Context quản lý trạng thái toàn cục.
- Services xử lý nghiệp vụ và giao tiếp với API.
- Types định nghĩa cấu trúc dữ liệu.
- Hooks và Utils chứa các logic dùng chung.

## 7. Quản lý trạng thái

Dự án sử dụng React Context API kết hợp React Hooks để quản lý dữ liệu giữa các component.

| Context | Chức năng |
| --- | --- |
| AuthProvider | Quản lý đăng nhập và thông tin người dùng |
| CartProvider | Quản lý giỏ hàng |
| LanguageProvider | Quản lý ngôn ngữ và nội dung dịch |
| ToastProvider | Hiển thị thông báo phản hồi thao tác |
| ProductSoundProvider | Quản lý âm thanh tương tác |

### Các React Hooks

- useState: Quản lý trạng thái component.
- useEffect: Gọi API và xử lý tác vụ phụ.
- useContext: Truy cập trạng thái toàn cục.
- Custom Hooks: Tái sử dụng logic giữa các component.

## 8. Web API

Dự án sử dụng REST API từ MockAPI kết hợp Axios để thực hiện các thao tác liên quan đến danh mục, sản phẩm và tồn kho.

File cấu hình Axios:

```text
src/services/api.ts
```

Axios được cấu hình timeout mặc định 10 giây.

Trong môi trường phát triển, request được gửi thông qua proxy:

```text
/mockapi/api/v1
```

Proxy được cấu hình trong file `vite.config.ts`.

Phiên bản đã build gọi trực tiếp địa chỉ MockAPI được cấu hình trong api.ts.

### Danh sách API

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| GET | /categories | Lấy danh sách danh mục |
| GET | /products | Lấy danh sách sản phẩm |
| GET | /products/:id | Lấy chi tiết sản phẩm |
| POST | /products | Thêm sản phẩm |
| PATCH | /products/:id | Cập nhật một phần thông tin sản phẩm |
| PUT | /products/:id | Thay thế dữ liệu sản phẩm |
| DELETE | /products/:id | Xóa sản phẩm |

Các endpoint được nối với Base URL của Axios.

Nếu sử dụng MockAPI riêng, cần tạo hai resource:

```text
categories
products
```

Đồng thời cập nhật địa chỉ API trong:

```text
src/services/api.ts
vite.config.ts
restore-mockapi.js
```

Cấu trúc dữ liệu phải tương thích với kiểu dữ liệu trong `src/types/index.ts`.

## 9. Hệ thống Services

| File | Chức năng |
| --- | --- |
| api.ts | Cấu hình Axios |
| categoryService.ts | Lấy dữ liệu danh mục |
| productService.ts | Thêm, sửa, xóa sản phẩm và quản lý tồn kho |
| authService.ts | Đăng nhập, đăng ký và quản lý tài khoản demo |
| cartService.ts | Lưu trữ và xử lý giỏ hàng |
| orderService.ts | Tạo, hủy và cập nhật đơn hàng |
| reviewService.ts | Quản lý đánh giá sản phẩm |
| settingsService.ts | Quản lý cài đặt người dùng |
| homeMediaService.ts | Quản lý banner và video trang chủ |
| imageHostingService.ts | Tải hình ảnh lên ImgBB |
| translationService.ts | Dịch nội dung bằng MyMemory |
| uploadService.ts | Tải hình ảnh và video qua middleware Vite |

### Luồng gọi API

```mermaid
sequenceDiagram
    participant U as User
    participant P as React Page
    participant S as Service
    participant A as Axios
    participant M as MockAPI

    U->>P: Thực hiện thao tác
    P->>S: Gọi hàm xử lý
    S->>A: Gửi HTTP Request
    A->>M: Request API
    M-->>A: JSON Response
    A-->>S: Trả về dữ liệu
    S-->>P: Cập nhật dữ liệu
    P-->>U: Hiển thị kết quả
```

## 10. Quản lý và lưu trữ dữ liệu

### MockAPI

- Danh mục sản phẩm.
- Thông tin sản phẩm.
- Giá sản phẩm.
- Số lượng tồn kho.
- Trạng thái sản phẩm.

Trạng thái sản phẩm có cơ chế lưu cục bộ dự phòng nếu API không cập nhật được.

### LocalStorage

- Tài khoản demo.
- Thông tin hồ sơ.
- Giỏ hàng.
- Đơn hàng.
- Đánh giá sản phẩm.
- Địa chỉ giao hàng.
- Cài đặt cá nhân.
- Ngôn ngữ website.
- Lịch sử trò chuyện.
- Cấu hình media cục bộ.

### ImgBB

Sử dụng để lưu trữ hình ảnh được tải lên thông qua dịch vụ lưu trữ ảnh.

### Thư mục public

Sử dụng để lưu trữ các tài nguyên tĩnh và tệp được tải lên thông qua middleware trong môi trường phát triển.

```text
public/images/
public/videos/
public/sounds/
```

### API nội bộ trong môi trường phát triển

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| POST | /api/upload?kind=image | Tải ảnh vào thư mục public/images |
| POST | /api/upload?kind=video | Tải video vào thư mục public/videos |
| POST | /api/home-defaults | Cập nhật cấu hình media mặc định |

Các endpoint này được triển khai trong `vite.config.ts` bằng configureServer.

Chỉ hoạt động khi chạy môi trường phát triển bằng `npm run dev`. Khi triển khai website thực tế cần xây dựng backend và dịch vụ lưu trữ tệp tương ứng.

## 11. Quy trình mua hàng

```mermaid
flowchart TD
    A[Xem sản phẩm] --> B[Chi tiết sản phẩm]
    B --> C{Lựa chọn mua hàng}
    C -->|Thêm vào giỏ| D[Giỏ hàng]
    C -->|Mua ngay| E[Thanh toán]
    D --> E
    E --> F[Nhập thông tin giao hàng]
    F --> G[Chọn phương thức thanh toán]
    G --> H[Kiểm tra tồn kho]
    H --> I{Đủ số lượng?}
    I -->|Không| J[Thông báo lỗi]
    I -->|Có| K[Cập nhật tồn kho]
    K --> L[Tạo đơn hàng]
    L --> M[Theo dõi đơn hàng]
    M --> N[Đánh giá sản phẩm]
```

### Phương thức thanh toán

- Thanh toán khi nhận hàng (COD).
- Thanh toán chuyển khoản bằng mã QR (VietQR).

Hệ thống thanh toán hiện tại được triển khai ở mức mô phỏng. Việc xác nhận chuyển khoản chưa được kết nối trực tiếp với hệ thống ngân hàng.

## 12. Hỗ trợ đa ngôn ngữ

Website hỗ trợ ba ngôn ngữ:

- Tiếng Việt.
- Tiếng Anh.
- Tiếng Nhật.

Dữ liệu ngôn ngữ được quản lý trong thư mục:

```text
src/i18n/
```

LanguageProvider quản lý ngôn ngữ hiện tại và cung cấp hàm dịch nội dung cho các component.

MyMemory được sử dụng để hỗ trợ dịch tự động tên và mô tả sản phẩm.

Ngôn ngữ được lưu trên trình duyệt để duy trì lựa chọn khi người dùng tải lại website.

## 13. Hệ thống trò chuyện

Hệ thống Chatbox cho phép người dùng:

- Xem danh sách cửa hàng.
- Lựa chọn cửa hàng cần liên hệ.
- Gửi tin nhắn.
- Xem lịch sử hội thoại.
- Lưu trữ hội thoại riêng theo tài khoản trên trình duyệt.

Hiện tại hệ thống chat hoạt động ở mức frontend, chưa kết nối máy chủ chat, AI tư vấn hoặc cơ chế đồng bộ tin nhắn thời gian thực.

## 14. Hệ thống âm thanh

Website hỗ trợ tùy chỉnh âm thanh tương tác nhằm tăng trải nghiệm người dùng.

Các bộ âm thanh hiện tại:

- Forza Horizon.
- Grand Theft Auto V.
- Red Dead Redemption 2.

Âm thanh được lưu trong:

```text
public/sounds/
```

ProductSoundProvider quản lý âm thanh tương tác theo tùy chọn của người dùng.

## 15. Khôi phục dữ liệu MockAPI

Dự án cung cấp file:

```text
restore-mockapi.js
```

File hỗ trợ bổ sung danh mục và sản phẩm còn thiếu, cập nhật dữ liệu mẫu theo tên, ưu tiên giữ ID, tồn kho hiện có và hình ảnh hợp lệ.

### Xem trước thay đổi

```bash
node restore-mockapi.js --preview
```

### Khôi phục dữ liệu

```bash
node restore-mockapi.js
```

Script tạo file sao lưu dữ liệu trước khi thực hiện thay đổi:

```text
mockapi-backup-<timestamp>.json
```

Lưu ý: Chỉ thực hiện khôi phục khi cần thiết. Script có thể thay đổi dữ liệu MockAPI đang được các thành viên sử dụng chung.

## 16. Trạng thái phát triển

### Các chức năng đã triển khai

- [x] Trang chủ.
- [x] Danh sách sản phẩm.
- [x] Phân loại sản phẩm.
- [x] Tìm kiếm sản phẩm.
- [x] Chi tiết sản phẩm.
- [x] Đăng ký và đăng nhập demo.
- [x] Quản lý hồ sơ cá nhân.
- [x] Giỏ hàng.
- [x] Đặt hàng.
- [x] Thanh toán COD.
- [x] Hiển thị mã QR chuyển khoản.
- [x] Quản lý đơn mua.
- [x] Đánh giá sản phẩm.
- [x] Quản lý sản phẩm dành cho Admin.
- [x] Quản lý tồn kho.
- [x] Quản lý đơn hàng dành cho Admin.
- [x] Thống kê doanh thu.
- [x] Quản lý banner và video.
- [x] Hỗ trợ đa ngôn ngữ.
- [x] Dịch nội dung sản phẩm tự động.
- [x] Tùy chỉnh âm thanh.
- [x] Trang cài đặt tài khoản.
- [x] Giao diện trò chuyện và lưu hội thoại cục bộ.
- [x] Giao diện thông báo.
- [x] Trang giới thiệu.
- [x] Trang liên hệ.
- [x] Trang lỗi 404.

### Các chức năng đang phát triển hoặc dự kiến

- [ ] Xây dựng backend riêng.
- [ ] Kết nối cơ sở dữ liệu chính thức.
- [ ] Xác thực người dùng bằng JWT hoặc phiên đăng nhập an toàn.
- [ ] Mã hóa và bảo vệ thông tin tài khoản.
- [ ] Phân quyền phía máy chủ.
- [ ] Đăng nhập bằng Google.
- [ ] Tích hợp AI tư vấn sản phẩm.
- [ ] Trò chuyện thời gian thực.
- [ ] Đồng bộ thông báo đơn hàng.
- [ ] Hệ thống mã giảm giá và voucher.
- [ ] Danh sách sản phẩm yêu thích.
- [ ] Lịch sử xem sản phẩm.
- [ ] Theo dõi quá trình vận chuyển.
- [ ] Tích hợp cổng thanh toán thực tế.
- [ ] Đồng bộ đơn hàng trên nhiều thiết bị.
- [ ] Hoàn thiện lưu trữ hình ảnh và video.
- [ ] Tối ưu hiệu năng website.
- [ ] Kiểm thử tự động.
- [ ] Triển khai website chính thức.

## 17. Giới hạn hiện tại

Japan Shop hiện là dự án frontend kết hợp API mô phỏng, chưa phải hệ thống thương mại điện tử hoàn chỉnh để vận hành thực tế.

| Chức năng | Hiện trạng |
| --- | --- |
| Xác thực | Tài khoản demo lưu bằng LocalStorage |
| Phân quyền | Kiểm tra vai trò ở frontend |
| Google Login | Có giao diện nhưng chưa tích hợp đăng nhập thật |
| Thanh toán | COD và VietQR ở mức demo |
| Voucher | Có giao diện nhưng chưa tính giảm giá |
| Chat | Lưu hội thoại cục bộ, chưa tích hợp AI |
| Thông báo | Có giao diện và bộ lọc, chưa đồng bộ sự kiện |
| Liên hệ | Sử dụng mailto, chưa có API tiếp nhận phản hồi |
| Đơn hàng | Chưa đồng bộ với cơ sở dữ liệu chung |
| Đánh giá | Lưu dữ liệu trên trình duyệt |
| Upload media | Một số chức năng phụ thuộc môi trường Vite |
| Đa ngôn ngữ | Tiếp tục hoàn thiện nội dung các màn hình còn lại |

## 18. Bảo mật

Không đưa các thông tin sau lên GitHub:

- Mật khẩu người dùng.
- Khóa API riêng tư.
- Thông tin khách hàng thực tế.
- File cấu hình chứa dữ liệu nhạy cảm.
- Thông tin xác thực cơ sở dữ liệu.

Khuyến nghị bổ sung vào `.gitignore`:

```gitignore
.env
.env.local
.env.*.local
```

Khi triển khai website thực tế, cần xây dựng hệ thống xác thực, băm mật khẩu, phân quyền phía máy chủ và bảo vệ các API.

Không sử dụng LocalStorage để lưu mật khẩu hoặc thông tin nhạy cảm trong môi trường thực tế.

## 19. Quy trình phát triển

Trước khi thực hiện thay đổi, cập nhật mã nguồn từ GitHub:

```bash
git pull
```

Tạo nhánh riêng khi phát triển chức năng mới:

```bash
git switch -c feature/ten-chuc-nang
```

Kiểm tra mã nguồn:

```bash
npm run lint
```

Kiểm tra khả năng đóng gói:

```bash
npm run build
```

Lưu thay đổi:

```bash
git add .
git commit -m "feat: add new feature"
git push -u origin feature/ten-chuc-nang
```

### Quy ước commit

| Tiền tố | Ý nghĩa |
| --- | --- |
| feat | Thêm chức năng mới |
| fix | Sửa lỗi |
| style | Chỉnh sửa giao diện |
| refactor | Tổ chức lại mã nguồn |
| docs | Cập nhật tài liệu |
| perf | Tối ưu hiệu năng |
| test | Bổ sung kiểm thử |
| chore | Cập nhật cấu hình và thư viện |

## 20. Ghi chú phát triển

- Giữ cấu trúc mã nguồn rõ ràng và dễ bảo trì.
- Hạn chế lặp lại logic giữa các component.
- Ưu tiên tái sử dụng component và Custom Hook.
- Tách biệt giao diện và xử lý nghiệp vụ.
- Kiểm tra kiểu dữ liệu TypeScript.
- Kiểm tra lỗi trước khi merge code.
- Không tự ý thay đổi dữ liệu MockAPI đang được sử dụng chung.
- Cập nhật README khi bổ sung hoặc thay đổi chức năng.
- Kiểm tra npm run lint và npm run build trước khi đưa thay đổi lên GitHub.

---

**Japan Shop — Cửa hàng Nhật Bản**

Dự án thương mại điện tử sử dụng React và TypeScript.

Trạng thái: Đang tiếp tục phát triển.