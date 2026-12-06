export function HeroInfoBar() {
  const items = [
    'Entrega via Uber Flex',
    'Retirada combinada',
    'Pedido pelo WhatsApp',
  ] as const;

  return (
    <div
      aria-label="Informações de atendimento e entrega"
      className="border-b border-gold/30 bg-cream-light"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1.5 px-4 py-3 text-center text-xs font-medium text-olive/85 sm:gap-x-8 sm:py-3.5">
        {items.map((label, index) => (
          <span key={label} className="inline-flex items-center gap-2">
            {index > 0 && (
              <span
                aria-hidden="true"
                className="hidden h-1 w-1 rounded-full bg-gold sm:inline-block"
              />
            )}
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
