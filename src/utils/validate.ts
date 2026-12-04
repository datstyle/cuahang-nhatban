export interface ProductFormValues {
  name: string;
  price: string;
  category: string;
  description: string;
  stock: string;
}

export type ProductErrors = Partial<Record<keyof ProductFormValues, string>>;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export function validateProduct(values: ProductFormValues): ProductErrors {
  const errors: ProductErrors = {};

  const name = values.name.trim();
  if (!name) errors.name = "Vui lòng nhập tên sản phẩm.";
  else if (name.length < 3) errors.name = "Tên sản phẩm cần ít nhất 3 ký tự.";

  const price = Number(values.price);
  if (!values.price.trim()) errors.price = "Vui lòng nhập giá.";
  else if (!Number.isFinite(price) || price <= 0) errors.price = "Giá phải là số lớn hơn 0.";

  const stock = Number(values.stock);
  if (!values.stock.trim()) errors.stock = "Vui lòng nhập số lượng tồn kho.";
  else if (!Number.isInteger(stock) || stock < 0) errors.stock = "Tồn kho phải là số nguyên không âm.";

  if (!values.category) errors.category = "Vui lòng chọn danh mục.";

  if (!values.description.trim()) errors.description = "Vui lòng nhập mô tả.";

  return errors;
}

// Ảnh không bắt buộc: không chọn file thì hợp lệ
export function validateImageFile(file: File | null): string {
  if (!file) return "";
  if (!IMAGE_TYPES.includes(file.type)) return "Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.";
  if (file.size > MAX_IMAGE_SIZE) return "Ảnh cần nhỏ hơn 2 MB.";
  return "";
}

const MAX_VIDEO_SIZE = 20 * 1024 * 1024;

export function validateVideoFile(file: File | null): string {
  if (!file) return "";
  if (file.type !== "video/mp4") return "Chỉ chấp nhận video MP4.";
  if (file.size > MAX_VIDEO_SIZE) return "Video cần nhỏ hơn 20 MB.";
  return "";
}