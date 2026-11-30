type UploadKind = "image" | "video";

const upload = async (file: File, kind: UploadKind): Promise<string> => {
  let response: Response;

  try {
    response = await fetch(`/api/upload?kind=${kind}`, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
  } catch {
    throw new Error("Không kết nối được máy chủ tải tệp. Hãy chạy bằng npm run dev.");
  }

  if (!response.ok) {
    throw new Error(`Không tải được tệp lên (mã lỗi ${response.status}).`);
  }

  const data = (await response.json()) as { path?: string };
  if (!data.path) throw new Error("Máy chủ không trả về đường dẫn tệp.");

  return data.path;
};

export const uploadService = {
  uploadImage: (file: File) => upload(file, "image"),
  uploadVideo: (file: File) => upload(file, "video"),
};