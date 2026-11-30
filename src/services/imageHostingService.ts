interface ImgBBResponse {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
}

interface CloudinaryResponse {
  secure_url?: string;
  error?: {
    message?: string;
  };
}

const getImgBBApiKey = (): string => {
  const apiKey = import.meta.env.VITE_IMGBB_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "Thiếu API key ImgBB. Thêm VITE_IMGBB_API_KEY vào .env.local rồi khởi động lại ứng dụng.",
    );
  }

  return apiKey;
};

const getCloudinaryConfig = () => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !uploadPreset) {
    throw new Error("Thiếu cấu hình Cloudinary để tải video.");
  }

  return { cloudName, uploadPreset };
};

export const isDataImage = (source: string | undefined): source is string =>
  Boolean(source?.startsWith("data:image/"));

export const isImageHostingConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_IMGBB_API_KEY?.trim());

const uploadToImgBB = async (
  image: File | string,
  name?: string,
): Promise<string> => {
  const apiKey = getImgBBApiKey();
  const body = new FormData();

  if (typeof image === "string") {
    const base64 = image.replace(/^data:image\/[^;]+;base64,/, "");
    body.append("image", base64);
  } else {
    body.append("image", image);
  }

  if (name) body.append("name", name);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    { method: "POST", body },
  );

  const result = (await response.json().catch(() => null)) as ImgBBResponse | null;
  const imageUrl = result?.data?.url ?? result?.data?.display_url;

  if (!response.ok || !result?.success || !imageUrl) {
    throw new Error(
      result?.error?.message || `ImgBB từ chối tải ảnh (${response.status}).`,
    );
  }

  return imageUrl;
};

export const uploadReviewMedia = async (
  file: File,
): Promise<{ type: "image" | "video"; url: string; name: string }> => {
  if (file.type.startsWith("image/")) {
    return {
      type: "image",
      url: await uploadToImgBB(file, file.name),
      name: file.name,
    };
  }

  const { cloudName, uploadPreset } = getCloudinaryConfig();
  const body = new FormData();

  body.append("file", file);
  body.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/video/upload`,
    { method: "POST", body },
  );

  const result = (await response.json()) as CloudinaryResponse;

  if (!response.ok || !result.secure_url) {
    throw new Error(
      result.error?.message || `Không tải được video đánh giá (${response.status}).`,
    );
  }

  return {
    type: "video",
    url: result.secure_url,
    name: file.name,
  };
};

export const uploadProductImage = async (source: string): Promise<string> => {
  if (!isDataImage(source)) return source;

  return uploadToImgBB(source);
};

export const uploadProductImages = async <
  T extends {
    image?: string;
    additionalImages?: string[];
  },
>(
  product: T,
): Promise<T> => {
  const [image, additionalImages] = await Promise.all([
    product.image
      ? uploadProductImage(product.image)
      : Promise.resolve(product.image),
    product.additionalImages
      ? Promise.all(product.additionalImages.map(uploadProductImage))
      : Promise.resolve(product.additionalImages),
  ]);

  return { ...product, image, additionalImages };
};