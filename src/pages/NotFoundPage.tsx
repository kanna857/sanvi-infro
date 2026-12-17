import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SEO } from '../components/common/SEO'

export function NotFoundPage() {
  return (
    <PageTransition>
      <SEO
        title="Page Not Found | SANVI INFRA PROJECTS"
        description="The requested page could not be found."
      />
      <section className="flex min-h-[75vh] items-center justify-center bg-[#F8F5EF] px-4 pt-24">
        <div className="max-w-md rounded-sm border border-[#0B0B0C]/15 bg-white p-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9B7B52]">
            404
          </span>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#0B0B0C]">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm text-[#5C5852]">
            The page you are looking for does not exist or has been relocated.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#0B0B0C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8F5EF]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
        </div>
      </section>
    </PageTransition>
  )
}
