export default function ModulePlaceholder({ icon: Icon, title, children }) {
  return (
    <section className="rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-teal-50 text-primary">
        <Icon size={22} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{children}</p>
    </section>
  );
}
