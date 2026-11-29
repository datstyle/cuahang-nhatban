import useLanguage from "../hooks/useLanguage";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export default function ErrorMessage({ message, onRetry, retryLabel }: ErrorMessageProps) {
  const { t } = useLanguage();

  return (
    <div className="alert alert-danger" role="alert">
      <p className={onRetry ? "mb-2" : "mb-0"}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline-danger btn-sm" onClick={onRetry}>
          {retryLabel ?? t("common.retry")}
        </button>
      )}
    </div>
  );
}