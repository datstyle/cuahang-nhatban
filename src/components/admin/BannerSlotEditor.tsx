import { useState } from "react";
import type { ChangeEvent } from "react";
import { uploadService } from "../../services/uploadService";
import type { BannerSlotData } from "../../types";
import { validateImageFile } from "../../utils/validate";

const MAX_IMAGES = 6;
const CUSTOM_LINK = "__custom";

interface LinkOption {
  value: string;
  label: string;
}

interface BannerSlotEditorProps {
  label: string;
  slot: BannerSlotData;
  linkOptions: LinkOption[];
  onChange: (changes: Partial<BannerSlotData>) => void;
  onError: (message: string) => void;
}

export default function BannerSlotEditor({
  label,
  slot,
  linkOptions,
  onChange,
  onError,
}: BannerSlotEditorProps) {
  const [uploading, setUploading] = useState(false);

  const isCustomLink = !linkOptions.some((option) => option.value === slot.link);

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const selected = files.slice(0, MAX_IMAGES - slot.images.length);

    for (const file of selected) {
      const message = validateImageFile(file);
      if (message) {
        onError(message);
        return;
      }
    }

    onError("");
    setUploading(true);
    try {
      const paths: string[] = [];
      for (const file of selected) {
        paths.push(await uploadService.uploadImage(file));
      }
      onChange({ images: [...slot.images, ...paths] });
    } catch (uploadError) {
      onError(uploadError instanceof Error ? uploadError.message : "Không tải được ảnh lên.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="border rounded p-3 h-100">
      <p className="fw-semibold mb-2">{label}</p>

      <div className="d-flex flex-wrap gap-2 mb-2">
        {slot.images.length === 0 && (
          <span className="small text-secondary">Chưa có ảnh (hiện khung xám).</span>
        )}

        {slot.images.map((src, index) => (
          <div key={`${src}-${index}`} className="text-center">
            <img
              src={src}
              alt=""
              className="rounded border d-block"
              style={{ width: 80, height: 50, objectFit: "cover" }}
            />
            <button
              type="button"
              className="btn btn-link btn-sm text-danger p-0"
              onClick={() =>
                onChange({ images: slot.images.filter((_, imageIndex) => imageIndex !== index) })
              }
            >
              Xóa
            </button>
          </div>
        ))}
      </div>

      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="form-control form-control-sm mb-1"
        disabled={uploading || slot.images.length >= MAX_IMAGES}
        onChange={handleFiles}
        aria-label={`${label}: thêm ảnh`}
      />
      <p className="small text-secondary mb-3">
        {uploading
          ? "Đang tải ảnh lên..."
          : `Tối đa ${MAX_IMAGES} ảnh, mỗi ảnh dưới 2 MB, tỉ lệ 16:10 (ví dụ 800×500).`}
      </p>

      <label className="form-label small mb-1">Bấm vào ảnh sẽ chuyển tới</label>
      <select
        className="form-select form-select-sm"
        value={isCustomLink ? CUSTOM_LINK : slot.link}
        onChange={(event) =>
          onChange({ link: event.target.value === CUSTOM_LINK ? "/" : event.target.value })
        }
      >
        {linkOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        <option value={CUSTOM_LINK}>Đường dẫn khác...</option>
      </select>

      {isCustomLink && (
        <input
          className="form-control form-control-sm mt-2"
          value={slot.link}
          placeholder="/products/12"
          aria-label={`${label}: đường dẫn tùy chọn`}
          onChange={(event) => onChange({ link: event.target.value })}
        />
      )}
    </div>
  );
}