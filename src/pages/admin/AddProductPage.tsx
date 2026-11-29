import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductForm from "../../components/ProductForm";
import { ProductService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { uploadService } from "../../services/uploadService";
import useToast from "../../types/useToast";
import type { Category } from "../../types";
import { getErrorMessage } from "../../utils/errors";
import type { ProductFormValues } from "../../utils/validate";


export default function AddProductPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    categoryService
      .getAll()
      .then((data) => {
        if (isActive) setCategories(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => {
        console.error(requestError);
        if (isActive) setError(getErrorMessage(requestError, "Không tải được danh mục."));
      });

    return () => {
      isActive = false;
    };
  }, []);

  const handleSubmit = async (values: ProductFormValues, imageFile: File | null) => {
    setSubmitting(true);
    setError("");

    let image = "";
    try {
      if (imageFile) image = await uploadService.uploadImage(imageFile);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Không tải được ảnh lên.");
      setSubmitting(false);
      return;
    }

    try {
      await ProductService.create({
        name: values.name.trim(),
        price: Number(values.price),
        image,
        category: values.category,
        description: values.description.trim(),
        stock: Number(values.stock),
        status: "visible",
      });
      showToast("Thêm sản phẩm thành công!");
      navigate("/admin/products");
    } catch (requestError) {
      console.error(requestError);
      setError(getErrorMessage(requestError, "Không thể thêm sản phẩm."));
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1 className="h4 mb-3">Thêm sản phẩm</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <ProductForm categories={categories} submitting={submitting} onSubmit={handleSubmit} />
    </section>
  );
}