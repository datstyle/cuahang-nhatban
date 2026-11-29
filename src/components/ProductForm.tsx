import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Category } from "../types";
import { validateImageFile, validateProduct } from "../utils/validate";
import type { ProductErrors, ProductFormValues } from "../utils/validate";

interface ProductFormProps {
  categories: Category[];
  submitting: boolean;
  onSubmit: (values: ProductFormValues, imageFile: File | null) => void;
}

const emptyValues: ProductFormValues = {
  name: "", price: "", category: "", description: "", stock: "",
};

export default function ProductForm({ categories, submitting, onSubmit }: ProductFormProps) {
  const [values, setValues] = useState<ProductFormValues>(emptyValues);
  const [errors, setErrors] = useState<ProductErrors>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  const preview = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : ""),
    [imageFile],
  );

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const key = event.target.name as keyof ProductFormValues;
    const { value } = event.target;
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    const message = validateImageFile(file);

    setImageError(message);
    if (message) {
      event.target.value = "";
      setImageFile(null);
      return;
    }
    setImageFile(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateProduct(values);
    setErrors(nextErrors);

    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      document.getElementById(`product-${firstInvalid}`)?.focus();
      return;
    }
    onSubmit(values, imageFile);
  };

  const cls = (key: keyof ProductFormValues, base = "form-control") =>
    `${base}${errors[key] ? " is-invalid" : ""}`;

  return (
    <form className="row g-3" style={{ maxWidth: 720 }} onSubmit={handleSubmit} noValidate>
      <div className="col-12">
        <label htmlFor="product-name" className="form-label">Tên sản phẩm</label>
        <input id="product-name" name="name" ref={nameRef} className={cls("name")}
          value={values.name} onChange={handleChange} />
        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
      </div>

      <div className="col-md-6">
        <label htmlFor="product-price" className="form-label">Giá (VNĐ)</label>
        <input id="product-price" name="price" type="number" min={0} className={cls("price")}
          value={values.price} onChange={handleChange} />
        {errors.price && <div className="invalid-feedback">{errors.price}</div>}
      </div>

      <div className="col-md-6">
        <label htmlFor="product-stock" className="form-label">Tồn kho</label>
        <input id="product-stock" name="stock" type="number" min={0} className={cls("stock")}
          value={values.stock} onChange={handleChange} />
        {errors.stock && <div className="invalid-feedback">{errors.stock}</div>}
      </div>

      <div className="col-12">
        <label htmlFor="product-category" className="form-label">Danh mục</label>
        <select id="product-category" name="category" className={cls("category", "form-select")}
          value={values.category} onChange={handleChange}>
          <option value="">-- Chọn danh mục --</option>
          {categories.map((category) => (
            <option key={category.id} value={category.name}>{category.name}</option>
          ))}
        </select>
        {errors.category && <div className="invalid-feedback">{errors.category}</div>}
      </div>

      <div className="col-12">
        <label htmlFor="product-image" className="form-label">Ảnh sản phẩm (không bắt buộc)</label>
        <input id="product-image" type="file" accept="image/jpeg,image/png,image/webp"
          className={`form-control${imageError ? " is-invalid" : ""}`}
          onChange={handleImageChange} />
        {imageError && <div className="invalid-feedback">{imageError}</div>}
        {preview && (
          <img src={preview} alt="Xem trước ảnh sản phẩm"
            className="mt-2 rounded border" style={{ maxHeight: 160 }} />
        )}
      </div>

      <div className="col-12">
        <label htmlFor="product-description" className="form-label">Mô tả</label>
        <textarea id="product-description" name="description" rows={4} className={cls("description")}
          value={values.description} onChange={handleChange} />
        {errors.description && <div className="invalid-feedback">{errors.description}</div>}
      </div>

      <div className="col-12 d-flex gap-2">
        <button type="submit" className="btn btn-danger" disabled={submitting}>
          {submitting ? "Đang lưu..." : "Thêm sản phẩm"}
        </button>
        <Link to="/admin/products" className="btn btn-outline-secondary">Hủy</Link>
      </div>
    </form>
  );
}