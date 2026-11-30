interface CloudinaryUploadResponse {
  secure_url?: string;
  error?: { message?: string };
}

const getCloudinaryConfig = () => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Thiếu cấu hình Cloudinary. Hãy điền Cloud Name và Unsigned Upload Preset trong file .env.local rồi khởi động lại ứng dụng.",
    );
  }

  return { cloudName, uploadPreset };
};

export const isDataImage = (source: string | undefined): source is string =>
  Boolean(source?.startsWith("data:image/"));

export const isCloudinaryConfigured = (): boolean => {
  return Boolean(
    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() &&
      import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim(),
  );
};

export const uploadReviewMedia = async (
  file: File,
): Promise<{ type: "image" | "video"; url: string; name: string }> => {
  const { cloudName, uploadPreset } = getCloudinaryConfig();
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/auto/upload`,
    { method: "POST", body },
  );
  const result = await response.json() as CloudinaryUploadResponse;

  if (!response.ok || !result.secure_url) {
    throw new Error(result.error?.message || `Không tải được tệp đánh giá (${response.status}).`);
  }

  return {
    type: file.type.startsWith("video/") ? "video" : "image",
    url: result.secure_url,
    name: file.name,
  };
};

export const uploadProductImage = async (source: string): Promise<string> => {
  if (!isDataImage(source)) return source;

  const { cloudName, uploadPreset } = getCloudinaryConfig();
  const body = new FormData();
  body.append("file", source);
  body.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: "POST", body },
  );
  const result = await response.json() as CloudinaryUploadResponse;

  if (!response.ok || !result.secure_url) {
    const message = result.error?.message || `Cloudinary từ chối ảnh (${response.status}).`;
    if (message.toLowerCase().includes("upload preset not found")) {
      throw new Error(
        `Cloudinary không tìm thấy preset "${uploadPreset}" trong cloud "${cloudName}". Kiểm tra preset trong đúng môi trường hoặc khởi động lại Vite.`,
      );
    }
    throw new Error(message);
  }

  return result.secure_url;
};

export const uploadProductImages = async <T extends {
  image?: string;
  additionalImages?: string[];
}>(product: T): Promise<T> => {
  const [image, additionalImages] = await Promise.all([
    product.image ? uploadProductImage(product.image) : Promise.resolve(product.image),
    product.additionalImages
      ? Promise.all(product.additionalImages.map(uploadProductImage))
      : Promise.resolve(product.additionalImages),
  ]);

  return { ...product, image, additionalImages } as T;
};
