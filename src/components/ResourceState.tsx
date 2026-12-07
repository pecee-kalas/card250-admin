import { AlertCircle, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { ResourceState as Resource } from "../hooks/useApiResource";

export default function ResourceState<T>({
  state,
  children,
  empty,
}: {
  state: Resource<T>;
  children: (data: T) => ReactNode;
  empty?: (data: T) => boolean;
}) {
  if (state.status === "loading") {
    return (
      <div className="loading-skeleton" role="status" aria-label="Loading current data">
        <LoaderCircle className="spin" size={16} />
        <span className="skeleton-line skeleton-line-short" />
        <div className="skeleton-row">
          <span />
          <span />
          <span />
        </div>
        <span className="skeleton-line" />
        <span className="skeleton-line" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="resource-error" role="alert">
        <AlertCircle size={18} />
        <span>{state.message}</span>
      </div>
    );
  }

  if (empty?.(state.data)) {
    return (
      <div className="empty-state">
        <strong>No records available</strong>
        <span>The API returned no records for this view.</span>
      </div>
    );
  }

  return children(state.data);
}
