export const uploadService = {
  uploadImage: async (file: File): Promise<string> => {
    let response: Response;

    try {
      response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
    } catch {
      throw new Error("Không kết nối được máy chủ tải ảnh. Hãy chạy bằng npm run dev.");
    }

    if (!response.ok) {
      throw new Error(`Không tải được ảnh lên (mã lỗi ${response.status}).`);
    }

    const data = (await response.json()) as { path?: string };
    if (!data.path) throw new Error("Máy chủ không trả về đường dẫn ảnh.");

    return data.path;
  },
};