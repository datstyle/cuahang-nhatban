import useLanguage from "../hooks/useLanguage";

interface LoadingProps {
  message?: string;
}

export default function Loading({ message }: LoadingProps) {
  const { t } = useLanguage();

  return (
    <div className="py-5 text-center" role="status">
      <div className="spinner-border text-danger" aria-hidden="true" />
      <p className="mt-3 mb-0">{message ?? t("common.loading")}</p>
    </div>
  );
}