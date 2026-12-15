export type TranslationLanguage = "en" | "ja";

interface TranslationResponse {
  responseStatus?: number;
  responseDetails?: string;
  responseData?: {
    translatedText?: string;
  };
}

const MAX_QUERY_BYTES = 450;
const encoder = new TextEncoder();
const translationCache = new Map<string, string>();

const splitText = (text: string): string[] => {
  const chunks: string[] = [];
  let remaining = text;

  while (encoder.encode(remaining).length > MAX_QUERY_BYTES) {
    let bytes = 0;
    let end = 0;

    for (const character of remaining) {
      const characterLength = encoder.encode(character).length;
      if (bytes + characterLength > MAX_QUERY_BYTES) break;
      bytes += characterLength;
      end += character.length;
    }

    const space = remaining.lastIndexOf(" ", end);
    const boundary = space > end * 0.6 ? space : end;
    chunks.push(remaining.slice(0, boundary));
    remaining = remaining.slice(boundary).trimStart();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
};

const decodeHtmlEntities = (text: string): string => {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
};

const getApiErrorMessage = (details?: string): string => {
  const message = details?.trim();
  if (!message) return "MyMemory không trả về nội dung dịch.";

  if (/quota|limit|used all available/i.test(message)) {
    return "MyMemory đã hết hạn mức dịch miễn phí. Hãy thử lại vào ngày mai hoặc cấu hình email MyMemory.";
  }

  return message;
};

export const translateText = async (
  text: string,
  target: TranslationLanguage,
  signal?: AbortSignal,
): Promise<string> => {
  if (!text.trim()) return "";

  const cacheKey = `${target}:${text}`;
  const cachedTranslation = translationCache.get(cacheKey);
  if (cachedTranslation) return cachedTranslation;

  const chunks = splitText(text);
  const translations: string[] = [];

  for (const chunk of chunks) {
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", chunk);
    url.searchParams.set("langpair", `vi|${target}`);
    url.searchParams.set("mt", "1");

    const contactEmail = import.meta.env.VITE_MYMEMORY_EMAIL?.trim();
    if (contactEmail) url.searchParams.set("de", contactEmail);

    let response: Response;
    try {
      response = await fetch(url, { signal });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new Error(
        "Không kết nối được dịch vụ dịch MyMemory. Hãy kiểm tra mạng rồi thử lại.",
        { cause: error },
      );
    }

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error("MyMemory đang giới hạn số lượt dịch. Vui lòng thử lại sau.");
      }
      throw new Error(`MyMemory trả về lỗi HTTP ${response.status}.`);
    }

    let result: TranslationResponse;
    try {
      result = await response.json() as TranslationResponse;
    } catch {
      throw new Error("MyMemory trả về dữ liệu không hợp lệ.");
    }

    const translatedText = result.responseData?.translatedText;
    if (result.responseStatus !== 200 || !translatedText) {
      throw new Error(getApiErrorMessage(result.responseDetails));
    }

    translations.push(decodeHtmlEntities(translatedText).trim());
  }

  const translatedText = translations.join(" ");
  translationCache.set(cacheKey, translatedText);
  return translatedText;
};
