import { safeSetItem } from "../utils/storage";

export interface VietQrBank {
  id: number;
  name: string;
  code: string;
  bin: string;
  shortName: string;
  logo: string;
  transferSupported: number;
  lookupSupported: number | null;
}

interface BankCache {
  savedAt: number;
  banks: VietQrBank[];
}

const ENDPOINT = "https://api.vietqr.io/v2/banks";
const CACHE_KEY = "japan-shop-vietqr-banks";
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

let memory: VietQrBank[] | null = null;
let pending: Promise<VietQrBank[]> | null = null;

const normalizeBanks = (value: unknown): VietQrBank[] => {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is VietQrBank => {
      if (typeof item !== "object" || item === null) return false;
      const bank = item as Partial<VietQrBank>;
      return (
        typeof bank.code === "string" &&
        typeof bank.shortName === "string" &&
        typeof bank.name === "string"
      );
    })
    .map((bank) => ({ ...bank, shortName: bank.shortName.trim() || bank.code }))
    .sort((a, b) => a.shortName.localeCompare(b.shortName, "vi"));
};

const readCache = (): VietQrBank[] | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw) as Partial<BankCache>;
    if (!Array.isArray(cache.banks) || typeof cache.savedAt !== "number") {
      return null;
    }

    return cache.banks;
  } catch {
    return null;
  }
};

const writeCache = (banks: VietQrBank[]) => {
  safeSetItem(
    localStorage,
    CACHE_KEY,
    JSON.stringify({ savedAt: Date.now(), banks } satisfies BankCache),
  );
};

export const bankService = {
  getBanks: (): Promise<VietQrBank[]> => {
    if (memory) return Promise.resolve(memory);
    if (pending) return pending;

    pending = (async () => {
      try {
        const response = await fetch(ENDPOINT);
        if (!response.ok) {
          throw new Error(`Không tải được danh sách ngân hàng (${response.status}).`);
        }

        const payload = (await response.json()) as { data?: unknown };
        const banks = normalizeBanks(payload.data);

        if (banks.length === 0) {
          throw new Error("Danh sách ngân hàng trả về không hợp lệ.");
        }

        memory = banks;
        writeCache(banks);
        return banks;
      } catch (error) {
        const cached = readCache();
        if (cached && cached.length > 0) {
          memory = cached;
          return cached;
        }

        throw error instanceof Error
          ? error
          : new Error("Không tải được danh sách ngân hàng.");
      }
    })().finally(() => {
      pending = null;
    });

    return pending;
  },

  isCacheFresh: (): boolean => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return false;
      const cache = JSON.parse(raw) as Partial<BankCache>;
      return (
        typeof cache.savedAt === "number" &&
        Date.now() - cache.savedAt < CACHE_TTL
      );
    } catch {
      return false;
    }
  },
};
