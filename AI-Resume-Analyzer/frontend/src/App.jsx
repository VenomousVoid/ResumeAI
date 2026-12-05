import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Hero from './components/sections/Hero'
import UploadSection from './components/sections/UploadSection'
import Features from './components/sections/Features'
import SocialProof from './components/sections/SocialProof'
import FinalCTA from './components/sections/FinalCTA'
import ScrollToTop from './components/ui/ScrollToTop'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-20 rounded-md bg-primary px-4 py-3 font-semibold text-background focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <UploadSection />
        <SocialProof />
        <Features />
        <FinalCTA />
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  )
}

export default App
