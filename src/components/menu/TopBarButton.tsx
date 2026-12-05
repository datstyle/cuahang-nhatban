interface TopBarButtonProps {
  icon: string;
  label: string;
  className?: string;
  onClick?: () => void;
  badge?: number;
}

export default function TopBarButton({
  icon,
  label,
  className = "",
  onClick,
  badge = 0,
}: TopBarButtonProps) {
  return (
    <button
      type="button"
      className={`top-item ${className}`}
      data-sound-hover="true"
      data-sound-click="true"
      onClick={onClick}
    >
      <i className={`bi ${icon}`}></i>
      <span>{label}</span>
      {badge > 0 && <span className="top-item-badge" aria-label={`${badge}`}>{badge > 99 ? "99+" : badge}</span>}
    </button>
  );
}
