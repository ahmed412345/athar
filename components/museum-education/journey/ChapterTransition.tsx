"use client";

import { Link } from "@/i18n/routing";
import { Reveal } from "../ui/Reveal";

type Props = {
  eyebrow: string;
  title: string;
  text: string;
  href: string;
  label: string;
  variant?: "next" | "prev";
  children?: React.ReactNode;
};

/** Prominent bridge between chapters (Next at the end of chapter 1, Previous on chapter 2). */
export function ChapterTransition({ eyebrow, title, text, href, label, variant = "next", children }: Props) {
  return (
    <section className={`me-transition me-transition--${variant}`}>
      <div className="me-transition__glow" aria-hidden />
      <Reveal className="me-transition__inner">
        <p className="me-eyebrow">{eyebrow}</p>
        <h2 className="me-transition__title">{title}</h2>
        <p className="me-transition__text">{text}</p>
        {children}
        <Link href={href} className={variant === "next" ? "me-btn me-btn--xl" : "me-btn me-btn--ghost"}>
          {label}
        </Link>
      </Reveal>
    </section>
  );
}
