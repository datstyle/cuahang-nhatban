import type { Lang } from "../types";

const vi = {
  "nav.home": "Trang chủ",
  "nav.buy": "Mua",
  "nav.cart": "Giỏ hàng",
  "nav.about": "Giới thiệu",
  "nav.news": "Tin tức",
  "nav.feedback": "Phản hồi",
  "nav.settings": "Cài đặt",

  "search.placeholder": "Đồ cosplay genshin....",
  "search.button": "Tìm kiếm",

  "account.profile": "Hồ sơ của tôi",
  "account.cart": "Giỏ hàng của tôi",
  "account.orders": "Lịch sử mua hàng",
  "account.adminHome": "Trang Quản Lý Admin",
  "account.adminProducts": "Quản Lý Sản Phẩm",
  "account.logout": "Đăng xuất",

  "common.loading": "Đang tải...",
  "common.retry": "Thử lại",
  "common.viewDetail": "Xem chi tiết",

  "home.categories": "Danh mục sản phẩm",
  "home.all": "Tất cả",

  "products.title": "Sản phẩm",
  "products.loading": "Đang tải sản phẩm...",
  "products.loadError": "Không tải được danh sách sản phẩm. Vui lòng thử lại.",
  "products.noMatch": "Không tìm thấy sản phẩm phù hợp.",
  "products.none": "Chưa có sản phẩm nào.",
  "products.seeAll": "Xem tất cả sản phẩm",
  "products.noImage": "Chưa có ảnh sản phẩm",

  "detail.back": "← Quay lại danh sách",
  "detail.loading": "Đang tải thông tin sản phẩm...",
  "detail.idMissing": "Không tìm thấy mã sản phẩm.",
  "detail.notFound": "Không tìm thấy sản phẩm này.",
  "detail.loadError": "Không tải được thông tin sản phẩm. Vui lòng thử lại.",
  "detail.noDescription": "Chưa có mô tả cho sản phẩm này.",
  "detail.status": "Tình trạng",
  "detail.inStock": "Còn {count} sản phẩm",
  "detail.outOfStock": "Hết hàng",
  "detail.addToCart": "Thêm vào giỏ",
  "detail.added": "Đã thêm vào giỏ hàng",

  "cart.title": "Trang Giỏ hàng",
  "cart.searchPlaceholder": "Tìm kiếm",
  "cart.searchLabel": "Tìm sản phẩm trong giỏ hàng",
  "cart.tableLabel": "Sản phẩm trong giỏ hàng",
  "cart.selectAll": "Chọn tất cả sản phẩm",
  "cart.colProduct": "Sản phẩm",
  "cart.colPrice": "Đơn giá",
  "cart.colQty": "Số lượng",
  "cart.colAmount": "Số tiền",
  "cart.colShop": "Tên shop",
  "cart.colAction": "Thao tác",
  "cart.empty": "Giỏ hàng của bạn đang trống.",
  "cart.notFound": "Không tìm thấy sản phẩm trong giỏ hàng.",
  "cart.remove": "Xóa",

  "home.categoryList": "Danh sách",
  "home.banners": "Banner quảng cáo",

  "notFound.title": "Ôi, lỗi rồi X_X | 404",
  "notFound.message": "Xin hãy trở về trang trước hoặc trở về trang chủ",
  "notFound.home": "trở về trang chủ",
} as const;

export type TranslationKey = keyof typeof vi;
type Messages = Record<TranslationKey, string>;

const en: Messages = {
  "nav.home": "Home",
  "nav.buy": "Buy",
  "nav.cart": "Cart",
  "nav.about": "About",
  "nav.news": "News",
  "nav.feedback": "Feedback",
  "nav.settings": "Settings",

  "search.placeholder": "Genshin cosplay....",
  "search.button": "Search",

  "account.profile": "My profile",
  "account.cart": "My cart",
  "account.orders": "Order history",
  "account.adminHome": "Admin dashboard",
  "account.adminProducts": "Manage products",
  "account.logout": "Log out",

  "common.loading": "Loading...",
  "common.retry": "Try again",
  "common.viewDetail": "View details",

  "home.categories": "Product categories",
  "home.all": "All",

  "products.title": "Products",
  "products.loading": "Loading products...",
  "products.loadError": "Could not load products. Please try again.",
  "products.noMatch": "No matching products found.",
  "products.none": "No products yet.",
  "products.seeAll": "View all products",
  "products.noImage": "No product image",

  "detail.back": "← Back to list",
  "detail.loading": "Loading product details...",
  "detail.idMissing": "Product ID not found.",
  "detail.notFound": "This product could not be found.",
  "detail.loadError": "Could not load product details. Please try again.",
  "detail.noDescription": "No description for this product yet.",
  "detail.status": "Availability",
  "detail.inStock": "{count} in stock",
  "detail.outOfStock": "Out of stock",
  "detail.addToCart": "Add to cart",
  "detail.added": "Added to cart",

  "cart.title": "Shopping cart",
  "cart.searchPlaceholder": "Search",
  "cart.searchLabel": "Search products in your cart",
  "cart.tableLabel": "Products in your cart",
  "cart.selectAll": "Select all products",
  "cart.colProduct": "Product",
  "cart.colPrice": "Unit price",
  "cart.colQty": "Quantity",
  "cart.colAmount": "Amount",
  "cart.colShop": "Shop",
  "cart.colAction": "Actions",
  "cart.empty": "Your cart is empty.",
  "cart.notFound": "No products found in your cart.",
  "cart.remove": "Remove",
  "home.categoryList": "Categories",
  "home.banners": "Promotional banners",

  "notFound.title": "Oops, something broke X_X | 404",
  "notFound.message": "Please go back or return to the home page",
  "notFound.home": "back to home",
};

const ja: Messages = {
  "nav.home": "ホーム",
  "nav.buy": "購入",
  "nav.cart": "カート",
  "nav.about": "紹介",
  "nav.news": "ニュース",
  "nav.feedback": "ご意見",
  "nav.settings": "設定",

  "search.placeholder": "原神のコスプレ....",
  "search.button": "検索",

  "account.profile": "マイプロフィール",
  "account.cart": "マイカート",
  "account.orders": "購入履歴",
  "account.adminHome": "管理ページ",
  "account.adminProducts": "商品管理",
  "account.logout": "ログアウト",

  "common.loading": "読み込み中...",
  "common.retry": "再試行",
  "common.viewDetail": "詳細を見る",

  "home.categories": "商品カテゴリ",
  "home.all": "すべて",

  "products.title": "商品",
  "products.loading": "商品を読み込み中...",
  "products.loadError": "商品を読み込めませんでした。もう一度お試しください。",
  "products.noMatch": "該当する商品が見つかりません。",
  "products.none": "商品はまだありません。",
  "products.seeAll": "すべての商品を見る",
  "products.noImage": "商品画像なし",

  "detail.back": "← 一覧に戻る",
  "detail.loading": "商品情報を読み込み中...",
  "detail.idMissing": "商品IDが見つかりません。",
  "detail.notFound": "この商品は見つかりません。",
  "detail.loadError": "商品情報を読み込めませんでした。もう一度お試しください。",
  "detail.noDescription": "この商品の説明はまだありません。",
  "detail.status": "在庫状況",
  "detail.inStock": "在庫 {count} 点",
  "detail.outOfStock": "在庫切れ",
  "detail.addToCart": "カートに入れる",
  "detail.added": "カートに追加しました",

  "cart.title": "ショッピングカート",
  "cart.searchPlaceholder": "検索",
  "cart.searchLabel": "カート内の商品を検索",
  "cart.tableLabel": "カート内の商品",
  "cart.selectAll": "すべての商品を選択",
  "cart.colProduct": "商品",
  "cart.colPrice": "単価",
  "cart.colQty": "数量",
  "cart.colAmount": "金額",
  "cart.colShop": "ショップ名",
  "cart.colAction": "操作",
  "cart.empty": "カートは空です。",
  "cart.notFound": "カートに該当する商品がありません。",
  "cart.remove": "削除",

  "home.categoryList": "カテゴリ一覧",
  "home.banners": "広告バナー",

  "notFound.title": "あれ、エラーです X_X | 404",
  "notFound.message": "前のページに戻るか、ホームに戻ってください",
  "notFound.home": "ホームに戻る",

};

export const translations: Record<Lang, Messages> = { vi, en, ja };