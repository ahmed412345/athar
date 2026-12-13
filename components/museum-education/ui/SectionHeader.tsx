import { Reveal } from "./Reveal";

export function SectionHeader({
  index,
  eyebrow,
  title,
  lead,
  center = false,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  lead?: string;
  center?: boolean;
}) {
  return (
    <Reveal className={`me-sechead${center ? " me-center" : ""}`}>
      <p className="me-eyebrow">
        {index && <span className="me-eyebrow__idx">{index}</span>}
        {eyebrow}
      </p>
      <h2 className="me-h2">{title}</h2>
      {lead && <p className="me-lead">{lead}</p>}
      <span className="me-divider" aria-hidden>
        <i />
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path d="M12 3l2.2 6.8H21l-5.5 4 2.1 6.7L12 16.4l-5.6 4.1 2.1-6.7L3 9.8h6.8z" fill="currentColor" />
        </svg>
        <i />
      </span>
    </Reveal>
  );
}
