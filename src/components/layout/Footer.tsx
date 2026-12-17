import { ArrowUpRight, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND_INFO, buildWhatsAppUrl } from '../../data/brand'
import { BrandMark } from '../common/BrandMark'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-[#C8A97E]/25 bg-[#0B0B0C] text-[#F8F5EF]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <BrandMark light />
            <p className="mt-5 font-serif text-lg italic text-[#DFC7A4]">
              “{BRAND_INFO.tagline}”
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A59E94]">
              {BRAND_INFO.sectorSummary}
            </p>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
              Navigation
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#A59E94]">
              <li>
                <Link to="/" className="transition hover:text-[#F8F5EF]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-[#F8F5EF]">
                  About SANVI INFRA PROJECTS
                </Link>
              </li>
              <li>
                <Link to="/properties" className="transition hover:text-[#F8F5EF]">
                  Explore Properties
                </Link>
              </li>
              <li>
                <Link to="/projects-3d" className="transition hover:text-[#F8F5EF]">
                  Explore Projects in 3D
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-[#F8F5EF]">
                  Contact &amp; Advisory
                </Link>
              </li>
            </ul>
          </div>

          {/* Regulatory Compliance Column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
              Approval Standards
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#A59E94]">
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#C8A97E] shrink-0" />
                <span>HMDA Approved Standards</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#C8A97E] shrink-0" />
                <span>DTCP Approved Standards</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#C8A97E] shrink-0" />
                <span>RERA Approved Compliance</span>
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-[#A59E94]/80">
              Individual property approval badges are assigned strictly upon verified project documentation.
            </p>
          </div>

          {/* Direct Contact Column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
              Hyderabad Desk
            </h3>
            <div className="mt-5 space-y-4 text-sm text-[#A59E94]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#C8A97E] shrink-0" />
                <span>{BRAND_INFO.location}</span>
              </div>
              <a
                href={BRAND_INFO.telHref}
                className="flex items-center gap-3 text-[#F8F5EF] transition hover:text-[#C8A97E]"
              >
                <Phone className="h-4 w-4 text-[#C8A97E] shrink-0" />
                <span className="font-medium tracking-wide">
                  {BRAND_INFO.phoneFormatted}
                </span>
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-[#C8A97E]/45 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#C8A97E] transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Direct</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#A59E94] sm:flex-row sm:items-center">
          <p>
            © {CURRENT_YEAR} {BRAND_INFO.name}. All rights reserved.
          </p>
          <p>
            Hyderabad, Telangana, India · Direct Line:{' '}
            <a
              href={BRAND_INFO.telHref}
              className="text-[#C8A97E] hover:underline"
            >
              {BRAND_INFO.phoneDisplay}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
