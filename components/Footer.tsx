import { AUTHOR, DIGITAL_HEROES } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 text-sm sm:flex-row">
        <div className="text-center text-slate-600 dark:text-slate-300 sm:text-left">
          Built by{" "}
          <span className="font-semibold text-slate-900 dark:text-white">
            {AUTHOR.name}
          </span>{" "}
          ·{" "}
          <a
            href={`mailto:${AUTHOR.email}`}
            className="font-medium text-brand-600 underline dark:text-brand-500"
          >
            {AUTHOR.email}
          </a>
        </div>
        <a
          href={DIGITAL_HEROES.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          {DIGITAL_HEROES.label}
        </a>
      </div>
    </footer>
  );
}
