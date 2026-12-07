import type { ReactNode } from "react";

interface Props {
  title: string;
  value: number | string;
  icon: ReactNode;
  description?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  description,
}: Props) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-header">
        <span>{title}</span>
      </div>

      <div className="stat-value">
        {value.toLocaleString()}
      </div>
      {description && <p className="stat-description">{description}</p>}
    </div>
  );
}
