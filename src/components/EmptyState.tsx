import type { ReactNode } from "react";

interface EmptyStateProps {
  message: string;
  children?: ReactNode;
}

export default function EmptyState({ message, children }: EmptyStateProps) {
  return (
    <div className="alert alert-light border text-center py-5">
      <p className={children ? "mb-3" : "mb-0"}>{message}</p>
      {children}
    </div>
  );
}