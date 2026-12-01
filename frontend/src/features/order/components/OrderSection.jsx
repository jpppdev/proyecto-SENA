export default function OrderSection({ id, icon, title, children }) {
  return (
    <section aria-labelledby={id} className="@container min-w-0 rounded-2xl border border-border-clear/40 bg-background-div/80 p-2.5 shadow-sm sm:p-4 lg:rounded-3xl lg:p-5">
      <h2 id={id} className="mb-3 flex items-center gap-2 text-subtitle font-heading @sm:mb-4 @sm:gap-3 @sm:text-title">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-linear-to-b from-brand to-brand-hover text-text-inverse shadow-sm">
          {icon}
        </span>
        <span className="min-w-0 wrap-anywhere">{title}</span>
      </h2>
      {children}
    </section>
  );
}
