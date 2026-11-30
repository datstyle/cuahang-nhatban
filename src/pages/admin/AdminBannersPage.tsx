import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import BannerSlotEditor from "../../components/admin/BannerSlotEditor";
import { categoryService } from "../../services/categoryService";
import { defaultHomeMedia, homeMediaService } from "../../services/homeMediaService";
import { uploadService } from "../../services/uploadService";
import useToast from "../../types/useToast";
import type { BannerCardData, BannerSlotData, Category, HomeMedia } from "../../types";
import { categoryLink, PRODUCTS_LINK } from "../../utils/links";
import { validateVideoFile } from "../../utils/validate";

export default function AdminBannersPage() {
  const { showToast } = useToast();
  const [draft, setDraft] = useState<HomeMedia>(() => homeMediaService.get());
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [savingDefault, setSavingDefault] = useState(false);

  useEffect(() => {
    let isActive = true;

    categoryService
      .getAll()
      .then((data) => {
        if (isActive) setCategories(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => console.error(requestError));

    return () => {
      isActive = false;
    };
  }, []);

  const linkOptions = [
    { value: PRODUCTS_LINK, label: "Danh sách sản phẩm (trang chủ)" },
    ...categories.map((category) => ({
      value: categoryLink(category),
      label: `Danh mục: ${category.name}`,
    })),
  ];

  const updateCard = (cardId: string, changes: Partial<BannerCardData>) => {
    setDraft((current) => ({
      ...current,
      banners: current.banners.map((card) =>
        card.id === cardId ? { ...card, ...changes } : card,
      ),
    }));
  };

  const updateSlot = (cardId: string, slotId: string, changes: Partial<BannerSlotData>) => {
    setDraft((current) => ({
      ...current,
      banners: current.banners.map((card) =>
        card.id !== cardId
          ? card
          : {
              ...card,
              slots: card.slots.map((slot) =>
                slot.id === slotId ? { ...slot, ...changes } : slot,
              ),
            },
      ),
    }));
  };

  const handleVideoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;

    const message = validateVideoFile(file);
    if (message) {
      setError(message);
      return;
    }

    setError("");
    setUploadingVideo(true);
    try {
      const path = await uploadService.uploadVideo(file);
      setDraft((current) => ({ ...current, videoSrc: path }));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Không tải được video lên.");
    } finally {
      setUploadingVideo(false);
    }
  };

  const validateDraft = (): boolean => {
    for (const card of draft.banners) {
      for (const slot of card.slots) {
        if (!slot.link.startsWith("/")) {
          setError(`Đường dẫn trong banner "${card.title || card.id}" phải bắt đầu bằng "/".`);
          return false;
        }
      }
    }
    return true;
  };

  const handleSave = () => {
    if (!validateDraft()) return;

    if (!homeMediaService.save(draft)) {
      setError("Không lưu được vì bộ nhớ trình duyệt đã đầy.");
      return;
    }

    setError("");
    showToast("Đã lưu trên máy này");
  };

  const handleSaveAsDefault = async () => {
    if (!validateDraft()) return;

    const accepted = window.confirm(
      "Đặt cấu hình này làm mặc định cho cả dự án? Sau đó hãy commit file src/data/homeMediaDefaults.ts cùng public/images và public/videos.",
    );
    if (!accepted) return;

    setSavingDefault(true);
    try {
      await homeMediaService.saveAsDefault(draft);
      setError("");
      showToast("Đã đặt làm mặc định, trang sẽ tự tải lại");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Không đặt được mặc định.");
    } finally {
      setSavingDefault(false);
    }
  };

  const handleReset = () => {
    homeMediaService.reset();
    setDraft(defaultHomeMedia);
    setError("");
    showToast("Đã quay về cấu hình mặc định");
  };

  return (
    <section className="admin-banners">
      <div className="admin-page-heading">
        <h1>Banner &amp; video trang chủ</h1>
        <p>Chỉnh xong nhớ bấm "Lưu thay đổi". Cấu hình được lưu trên trình duyệt này.</p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row g-3 mb-3">
        {draft.banners.map((card, index) => (
          <div className="col-12" key={card.id}>
            <div className="card">
              <div className="card-body">
                <label className="form-label fw-semibold" htmlFor={`banner-title-${card.id}`}>
                  Banner {index + 1}: tiêu đề
                </label>
                <input
                  id={`banner-title-${card.id}`}
                  className="form-control mb-3"
                  maxLength={60}
                  value={card.title}
                  onChange={(event) => updateCard(card.id, { title: event.target.value })}
                />

                <div className="row g-3">
                  {card.slots.map((slot) => (
                    <div className="col-12" key={slot.id}>
                      <BannerSlotEditor
                        label="Ảnh banner"
                        slot={slot}
                        linkOptions={linkOptions}
                        onChange={(changes) => updateSlot(card.id, slot.id, changes)}
                        onError={setError}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <p className="fw-semibold mb-2">Video bên phải</p>

              {draft.videoSrc ? (
                <video
                  src={draft.videoSrc}
                  muted
                  controls
                  className="rounded mb-2 d-block"
                  style={{ maxHeight: 220, maxWidth: "100%" }}
                />
              ) : (
                <p className="small text-secondary">Chưa có video (hiện khung xám).</p>
              )}

              <input
                type="file"
                accept="video/mp4"
                className="form-control form-control-sm mb-1"
                disabled={uploadingVideo}
                onChange={handleVideoChange}
                aria-label="Chọn video MP4"
              />
              <p className="small text-secondary mb-2">
                {uploadingVideo
                  ? "Đang tải video lên..."
                  : "MP4, dưới 20 MB, nên dùng video dọc hoặc vuông vì khung hiển thị gần vuông."}
              </p>

              {draft.videoSrc && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => setDraft((current) => ({ ...current, videoSrc: "" }))}
                >
                  Gỡ video
                </button>
              )}
            </div>
          </div>
        </div>
      </div>    
      
      <div className="d-flex flex-wrap gap-2">
        <button type="button" className="btn btn-danger" onClick={handleSave}>
          Lưu thay đổi
        </button>
        <button
          type="button"
          className="btn btn-dark"
          disabled={savingDefault}
          onClick={handleSaveAsDefault}
        >
          {savingDefault ? "Đang ghi..." : "Đặt làm mặc định"}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={handleReset}>
          Quay về mặc định
        </button>

        <p>
          "Lưu thay đổi" chỉ áp dụng trên trình duyệt này. "Đặt làm mặc định" ghi vào dự án để
          máy khác cũng thấy (cần commit).
        </p>
      </div>
      
    </section>
  );
}