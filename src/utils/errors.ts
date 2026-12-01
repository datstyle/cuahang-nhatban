import { isAxiosError } from "axios";

export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (error.response) return `${fallback} (mã lỗi ${error.response.status})`;
    if (error.code === "ECONNABORTED") return `${fallback} (quá thời gian chờ)`;
    return `${fallback} (không kết nối được máy chủ)`;
  }
  return fallback;
}