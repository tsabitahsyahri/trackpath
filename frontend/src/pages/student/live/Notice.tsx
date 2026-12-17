import { Icon } from "../../../components/ui/Shared";

export function Loading({ text = "Memuat..." }: { text?: string }) {
  return <div className="card" role="status" style={{ padding: 24 }}>{text}</div>;
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="disclaimer" role="alert">
      <Icon name="info" size={18} />
      <span>
        {message}{" "}
        {onRetry && <button type="button" className="btn secondary" onClick={onRetry}>Coba lagi</button>}
      </span>
    </div>
  );
}

export function Disclaimer({ text }: { text: string }) {
  return (
    <div className="disclaimer">
      <Icon name="info" size={18} />
      <span>{text}</span>
    </div>
  );
}
