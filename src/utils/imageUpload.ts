interface ImageCompressionOptions {
  maxDimension?: number;
  quality?: number;
}

export const imageFileToDataUrl = (
  file: File,
  options: ImageCompressionOptions = {},
): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Tệp đã chọn không phải ảnh."));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      reject(new Error("Ảnh vượt quá dung lượng cho phép."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxDimension = options.maxDimension ?? 1400;
        const quality = options.quality ?? 0.85;
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Không thể xử lý ảnh."));
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", quality));
      };
      image.onerror = () => reject(new Error("Không thể đọc ảnh đã chọn."));
      image.src = String(reader.result);
    };

    reader.onerror = () => reject(new Error("Không thể đọc ảnh đã chọn."));
    reader.readAsDataURL(file);
  });
