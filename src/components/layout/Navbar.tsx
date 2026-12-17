import { AnimatePresence, motion } from 'framer-motion'
import { Menu, MessageCircle, Phone, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BRAND_INFO, buildWhatsAppUrl } from '../../data/brand'
import { BrandMark } from '../common/BrandMark'

const LEFT_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Bypass Kalvakuthi', to: '/projects/bypass-kalvakuthi' },
  { label: 'Manneguda', to: '/projects/manneguda' },
  { label: '3D Explorer', to: '/projects-3d' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
] as const

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null)
  const location = useLocation()
  const is3DPage = location.pathname.startsWith('/projects-3d')
  const mobileOpen = openMenuPath === location.pathname

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || is3DPage
          ? 'border-b border-white/10 bg-[#0B0B0C]/85 backdrop-blur-md'
          : 'bg-gradient-to-b from-[#0B0B0C]/75 via-[#0B0B0C]/35 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Navigation Links (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 xl:flex"
        >
          {LEFT_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors ${
                  isActive
                    ? 'text-[#C8A97E]'
                    : 'text-[#F8F5EF]/85 hover:text-[#C8A97E]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-0 -bottom-1 h-px bg-[#C8A97E]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Centered Brand Emblem */}
        <Link
          to="/"
          aria-label="SANVI INFRA PROJECTS Home"
          className="focus:outline-none xl:absolute xl:left-1/2 xl:-translate-x-1/2"
        >
          <BrandMark light />
        </Link>

        {/* Right Direct Call & Book a Visit Pill */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href={BRAND_INFO.telHref}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B0B0C]/50 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[#F8F5EF] backdrop-blur-sm transition hover:border-[#C8A97E]"
          >
            <Phone className="h-3 w-3 text-[#C8A97E]" />
            <span>{BRAND_INFO.phoneDisplay}</span>
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-[#C8A97E] bg-[#0B0B0C]/75 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F8F5EF] transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
          >
            <span>Book a Visit</span>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() =>
            setOpenMenuPath((prev) =>
              prev === location.pathname ? null : location.pathname,
            )
          }
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C8A97E]/35 text-[#F8F5EF] transition hover:border-[#C8A97E] xl:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#C8A97E]/20 bg-[#0B0B0C] xl:hidden"
          >
            <div className="space-y-1 px-4 py-5">
              {LEFT_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpenMenuPath(null)}
                  className={({ isActive }) =>
                    `block rounded-sm px-3 py-3 text-xs font-medium uppercase tracking-[0.2em] transition ${
                      isActive
                        ? 'bg-[#C8A97E]/15 text-[#C8A97E]'
                        : 'text-[#F8F5EF]/85 hover:bg-white/5 hover:text-[#C8A97E]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                <a
                  href={BRAND_INFO.telHref}
                  className="flex items-center justify-center gap-2 rounded-sm border border-[#C8A97E]/45 px-3 py-2.5 text-xs font-medium text-[#F8F5EF]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C8A97E]" />
                  Call {BRAND_INFO.phoneDisplay}
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-sm bg-[#C8A97E] px-3 py-2.5 text-xs font-semibold text-[#0B0B0C]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
