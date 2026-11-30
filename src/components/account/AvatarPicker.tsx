import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from "react";
import "../../css/AvatarPicker.css";

const VIEWPORT = 240;
const OUTPUT = 320;
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

interface AvatarPickerProps {
  value: string;
  name?: string;
  onChange: (value: string) => void;
}

interface CropSource {
  src: string;
  width: number;
  height: number;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
}

const clampOffset = (
  x: number,
  y: number,
  displayWidth: number,
  displayHeight: number,
) => ({
  x: Math.min(0, Math.max(VIEWPORT - displayWidth, x)),
  y: Math.min(0, Math.max(VIEWPORT - displayHeight, y)),
});

const coverScale = (width: number, height: number) =>
  Math.max(VIEWPORT / width, VIEWPORT / height);

export default function AvatarPicker({
  value,
  name,
  onChange,
}: AvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [crop, setCrop] = useState<CropSource | null>(null);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");

  const closeCropper = () => {
    setCrop(null);
    setZoom(MIN_ZOOM);
    setOffset({ x: 0, y: 0 });
    dragRef.current = null;
    imageRef.current = null;
  };

  useEffect(() => {
    if (!crop) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCropper();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [crop]);

  const base = crop ? coverScale(crop.width, crop.height) : 1;
  const displayWidth = crop ? crop.width * base * zoom : 0;
  const displayHeight = crop ? crop.height * base * zoom : 0;

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn file ảnh (JPG, PNG hoặc WEBP).");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ảnh quá lớn, vui lòng chọn ảnh nhỏ hơn 8 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setError("Không đọc được file ảnh.");
    reader.onload = () => {
      const src = String(reader.result);
      const image = new Image();

      image.onload = () => {
        const scale = coverScale(image.naturalWidth, image.naturalHeight);
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;

        imageRef.current = image;
        setCrop({
          src,
          width: image.naturalWidth,
          height: image.naturalHeight,
        });
        setZoom(MIN_ZOOM);
        setOffset({
          x: (VIEWPORT - width) / 2,
          y: (VIEWPORT - height) / 2,
        });
        setError("");
      };

      image.onerror = () => setError("Không đọc được ảnh này.");
      image.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!crop) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    setOffset(
      clampOffset(
        drag.originX + (event.clientX - drag.startX),
        drag.originY + (event.clientY - drag.startY),
        displayWidth,
        displayHeight,
      ),
    );
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const handleZoom = (nextZoom: number) => {
    if (!crop) return;

    const factor = nextZoom / zoom;
    const nextWidth = crop.width * base * nextZoom;
    const nextHeight = crop.height * base * nextZoom;

    setOffset(
      clampOffset(
        VIEWPORT / 2 - (VIEWPORT / 2 - offset.x) * factor,
        VIEWPORT / 2 - (VIEWPORT / 2 - offset.y) * factor,
        nextWidth,
        nextHeight,
      ),
    );
    setZoom(nextZoom);
  };

  const handleSaveCrop = () => {
    const image = imageRef.current;
    if (!crop || !image) return;

    const unit = 1 / (base * zoom);
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT;
    canvas.height = OUTPUT;

    const context = canvas.getContext("2d");
    if (!context) {
      setError("Trình duyệt không hỗ trợ cắt ảnh.");
      return;
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      image,
      -offset.x * unit,
      -offset.y * unit,
      VIEWPORT * unit,
      VIEWPORT * unit,
      0,
      0,
      OUTPUT,
      OUTPUT,
    );

    try {
      onChange(canvas.toDataURL("image/jpeg", 0.87));
      setError("");
      closeCropper();
    } catch {
      setError("Không thể xử lý ảnh, vui lòng chọn ảnh khác.");
    }
  };

  const handleRemove = () => {
    onChange("");
    setError("");
  };

  return (
    <div className="avatar-picker">
      <div className="avatar-picker-preview">
        {value ? (
          <img src={value} alt={name ? `Ảnh đại diện của ${name}` : "Ảnh đại diện"} />
        ) : (
          <i className="bi bi-person" aria-hidden="true" />
        )}
      </div>

      <input
        ref={inputRef}
        className="avatar-picker-file"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
      />

      <div className="avatar-picker-actions">
        <button
          type="button"
          className="avatar-picker-btn primary"
          onClick={() => inputRef.current?.click()}
        >
          <i className="bi bi-image" aria-hidden="true" />
          {value ? "Đổi ảnh" : "Chọn ảnh"}
        </button>

        {value && (
          <button
            type="button"
            className="avatar-picker-btn danger"
            onClick={handleRemove}
          >
            <i className="bi bi-trash3" aria-hidden="true" />
            Xoá ảnh
          </button>
        )}
      </div>

      {error && !crop && (
        <p className="avatar-picker-error" role="alert">
          {error}
        </p>
      )}

      {crop && (
        <div className="avatar-crop-overlay" onClick={closeCropper}>
          <div
            className="avatar-crop-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Cắt ảnh đại diện"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Cắt ảnh đại diện</h3>
            <p>Kéo ảnh để chọn vùng hiển thị, dùng thanh trượt để phóng to.</p>

            <div
              className="avatar-crop-stage"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <img
                src={crop.src}
                alt=""
                draggable={false}
                style={{
                  width: `${displayWidth}px`,
                  height: `${displayHeight}px`,
                  transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
                }}
              />
              <span className="avatar-crop-mask" aria-hidden="true" />
            </div>

            <label className="avatar-crop-zoom">
              <i className="bi bi-zoom-out" aria-hidden="true" />
              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                aria-label="Phóng to ảnh"
                onChange={(event) => handleZoom(Number(event.target.value))}
              />
              <i className="bi bi-zoom-in" aria-hidden="true" />
            </label>

            {error && (
              <p className="avatar-picker-error" role="alert">
                {error}
              </p>
            )}

            <div className="avatar-crop-actions">
              <button
                type="button"
                className="avatar-picker-btn"
                onClick={closeCropper}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="avatar-picker-btn primary"
                onClick={handleSaveCrop}
              >
                Dùng ảnh này
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
