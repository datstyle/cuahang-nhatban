import type { HomeMedia } from "../types";

// File này được ghi tự động khi admin bấm "Đặt làm mặc định" (chỉ chạy được bằng npm run dev).
// Nhớ commit file này cùng thư mục public/images và public/videos.
export const HOME_MEDIA_VERSION = 1796026995687;

export const homeMediaDefaults: HomeMedia = {
  "banners": [
    {
      "id": "card-1",
      "title": "Deal hot",
      "slots": [
        {
          "id": "card-1-a",
          "images": [
            "/images/1796026445440-6919c8.png",
            "/images/1796026507728-xhc4gq.jpg",
            "/images/1796026538967-ddvgxh.jpg"
          ],
          "link": "/#products"
        }
      ]
    },
    {
      "id": "card-2",
      "title": "Giảm giá đậm",
      "slots": [
        {
          "id": "card-2-a",
          "images": [
            "/images/1796026619891-rjtmry.webp",
            "/images/1796026633800-x8hxp1.webp",
            "/images/1796026836303-hc4lkl.jpg"
          ],
          "link": "/?category=8&categoryName=V%C4%83n%20ph%C3%B2ng#products"
        }
      ]
    },
    {
      "id": "card-3",
      "title": "Sản phẩm hot",
      "slots": [
        {
          "id": "card-3-a",
          "images": [
            "/images/1796026659185-r7js7z.png",
            "/images/1796026683181-n02tjc.webp",
            "/images/1796026775873-jtz40w.jpg"
          ],
          "link": "/?category=4&categoryName=%C4%90%E1%BB%93%20ch%C6%A1i#products"
        }
      ]
    },
    {
      "id": "card-4",
      "title": "Ưu đãi trong tuần",
      "slots": [
        {
          "id": "card-4-a",
          "images": [
            "/images/1796026488761-6ugc39.jpg",
            "/images/1796026523564-3xslf0.jpg",
            "/images/1796026529745-k3bdzm.jpg"
          ],
          "link": "/?category=1&categoryName=Truy%E1%BB%87n%20anime#products"
        }
      ]
    }
  ],
  "videoSrc": "/videos/1796026426994-5zrt4g.mp4"
};
