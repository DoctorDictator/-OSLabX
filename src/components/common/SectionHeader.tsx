interface SectionHeaderProps {
  eyebrow?: string
  title: string
  description?: string
}

export function SectionHeader({
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <header className="max-w-4xl">
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#dfff5f]">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="text-4xl font-semibold leading-none tracking-normal text-[#f6f7ee] sm:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 max-w-3xl text-sm leading-6 text-[#aeb4a8] sm:text-base">
          {description}
        </p>
      ) : null}
    </header>
  )
}
