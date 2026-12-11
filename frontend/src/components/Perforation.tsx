/** The tear line of a ticket: a dashed rule with a punched notch at each end. */
export function Perforation({ vertical = false }: { vertical?: boolean }) {
  if (vertical) {
    return (
      <div className="relative hidden w-0 border-l-2 border-dashed border-line sm:block" aria-hidden>
        <span className="absolute -left-[13px] -top-3 size-6 rounded-full bg-paper" />
        <span className="absolute -bottom-3 -left-[13px] size-6 rounded-full bg-paper" />
      </div>
    );
  }
  return (
    <div className="relative mx-5 border-t-2 border-dashed border-line" aria-hidden>
      <span className="absolute -left-8 -top-[13px] size-6 rounded-full bg-paper" />
      <span className="absolute -right-8 -top-[13px] size-6 rounded-full bg-paper" />
    </div>
  );
}
