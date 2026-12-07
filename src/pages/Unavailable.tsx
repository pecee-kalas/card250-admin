import { ArrowUpRight, CircleDashed } from "lucide-react";
import { Link } from "react-router-dom";

export default function Unavailable({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">MODULE NOT CONNECTED</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <span className="availability-pill">
          <CircleDashed size={15} />
          Not configured
        </span>
      </header>
      <section className="panel unavailable-panel">
        <div className="unavailable-icon">
          <CircleDashed size={22} />
        </div>
        <div>
          <h2>Waiting for a supported API</h2>
          <p>
            This module is intentionally read-only and shows no sample or
            estimated production data. The backend contract must be available
            before this feature can be enabled.
          </p>
          <Link className="text-link" to="/system">
            View current system health <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </>
  );
}
