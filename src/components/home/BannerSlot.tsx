import { useState } from "react";
import { Link } from "react-router-dom";
import useRandomRotation from "../../hooks/useRandomRotation";
import type { BannerSlotData } from "../../types";

interface BannerSlotProps {
  slot: BannerSlotData;
  label: string;
}

export default function BannerSlot({ slot, label }: BannerSlotProps) {
  const [paused, setPaused] = useState(false);
  const current = useRandomRotation(slot.images.length, paused);

  if (slot.images.length === 0) {
    return (
      <div className="banner-slot banner-slot-empty" aria-hidden="true">
        <i className="bi bi-image" />
      </div>
    );
  }

  return (
    <Link
      to={slot.link}
      className="banner-slot"
      aria-label={label}
      data-sound-hover="true"
      data-sound-click="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slot.images.map((src, index) => (
        <img
          key={`${src}-${index}`}
          src={src}
          alt=""
          className={`banner-slot-image${index === current ? " active" : ""}`}
        />
      ))}
    </Link>
  );
}
