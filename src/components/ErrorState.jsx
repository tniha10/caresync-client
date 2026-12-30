import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorState({ message = "Something went wrong while loading data.", onRetry }) {
  return (
    <div className="error-state" role="alert">
      <AlertTriangle size={22} />
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-small" onClick={onRetry}>
          <RotateCcw size={14} /> Try again
        </button>
      )}
    </div>
  );
}
