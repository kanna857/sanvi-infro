import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { FloatingActions } from './components/common/FloatingActions'
import { SiteIntroVideo } from './components/common/SiteIntroVideo'
import { Navbar } from './components/layout/Navbar'
import { HomePage } from './pages/HomePage'

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const PropertiesPage = lazy(() =>
  import('./pages/PropertiesPage').then((m) => ({ default: m.PropertiesPage })),
)
const PropertyDetailsPage = lazy(() =>
  import('./pages/PropertyDetailsPage').then((m) => ({
    default: m.PropertyDetailsPage,
  })),
)
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const Projects3DPage = lazy(() =>
  import('./pages/Projects3DPage').then((m) => ({ default: m.Projects3DPage })),
)
const ProjectPresentationPage = lazy(() =>
  import('./pages/ProjectPresentationPage').then((m) => ({
    default: m.ProjectPresentationPage,
  })),
)
const AerialProjectViewPage = lazy(() =>
  import('./pages/AerialProjectViewPage').then((m) => ({
    default: m.AerialProjectViewPage,
  })),
)
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

function PageLoader() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F5EF] pt-24">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
    </div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/properties/:slug" element={<PropertyDetailsPage />} />
        <Route path="/projects/:projectSlug" element={<ProjectPresentationPage />} />
        <Route
          path="/projects/:projectSlug/aerial"
          element={<AerialProjectViewPage />}
        />
        <Route path="/projects-3d" element={<Projects3DPage />} />
        <Route path="/projects-3d/:projectSlug" element={<Projects3DPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

function shouldShowIntroInitially(): boolean {
  if (typeof window === 'undefined') return true
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false
  }
  return true
}

export function App() {
  const [showIntro, setShowIntro] = useState(shouldShowIntroInitially)

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <SiteIntroVideo
          visible={showIntro}
          onComplete={() => setShowIntro(false)}
        />
        <div className="flex min-h-screen flex-col bg-[#F8F5EF] text-[#151515]">
          <Navbar />
          <main className="flex-1">
            <AnimatedRoutes />
          </main>
          <FloatingActions />
        </div>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
