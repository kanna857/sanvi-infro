import { motion } from 'framer-motion'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
  dark?: boolean
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  dark = false,
}: SectionHeaderProps) {
  const centered = align === 'center'

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}
    >
      <div
        className={`inline-flex items-center gap-3 ${
          centered ? 'justify-center' : ''
        }`}
      >
        <span className="h-px w-8 bg-[#C8A97E]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C8A97E]">
          {eyebrow}
        </span>
      </div>
      <h2
        className={`mt-4 font-serif text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl leading-[1.12] ${
          dark ? 'text-[#F8F5EF]' : 'text-[#0B0B0C]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-sm sm:text-base leading-relaxed ${
            dark ? 'text-[#A59E94]' : 'text-[#5C5852]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}
