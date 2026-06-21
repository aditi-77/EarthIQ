import { useState, useEffect } from 'react'
import { Leaf, Sun, Moon, Menu } from 'lucide-react'
import LandingPage from './components/LandingPage'
import AuthScreen from './components/AuthScreen'
import Onboarding from './components/Onboarding'
import Dashboard from './components/Dashboard'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('landing') // 'landing', 'auth', 'onboarding', 'dashboard'
  const [authView, setAuthView] = useState('login') // 'login' or 'signup'
  const [theme, setTheme] = useState('dark') // 'dark' or 'light'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userProfile, setUserProfile] = useState(null)

  // Sync theme to document element
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.add('light-theme')
    } else {
      root.classList.remove('light-theme')
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  const navigateToAuth = (view = 'login') => {
    setAuthView(view)
    setCurrentPage('auth')
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToHome = () => {
    setCurrentPage('landing')
    setUserProfile(null)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAuthSuccess = () => {
    setCurrentPage('onboarding')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleGenerateProfile = (profileData) => {
    setUserProfile(profileData)
    setCurrentPage('dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogout = () => {
    setUserProfile(null)
    setCurrentPage('landing')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      {/* Premium Glass Header */}
      <header className="header">
        <div className="nav-container">
          <a href="#" className="logo-link" onClick={(e) => { e.preventDefault(); navigateToHome(); }}>
            <Leaf className="logo-leaf" fill="currentColor" size={24} />
            <span>EarthIQ</span>
          </a>

          {/* Navigation links - context-aware rendering */}
          {currentPage === 'landing' && (
            <ul className={`nav-menu ${mobileMenuOpen ? 'mobile-active' : ''}`}>
              <li><a href="#features" className="nav-item">Features</a></li>
              <li><a href="#why-us" className="nav-item">Why EarthIQ</a></li>
              <li><a href="#impact" className="nav-item">Impact Simulator</a></li>
              <li><a href="#testimonials" className="nav-item">Testimonials</a></li>
            </ul>
          )}

          {currentPage === 'auth' && (
            <ul className="nav-menu">
              <li><a href="#" onClick={(e) => { e.preventDefault(); navigateToHome(); }} className="nav-item">← Back to Home</a></li>
            </ul>
          )}

          {currentPage === 'onboarding' && (
            <ul className="nav-menu">
              <li><span className="nav-item" style={{ opacity: 0.7 }}>Creating Profile...</span></li>
            </ul>
          )}

          {currentPage === 'dashboard' && (
            <ul className="nav-menu">
              <li><span className="nav-item" style={{ color: 'var(--color-emerald)', fontWeight: 600 }}>Active Session</span></li>
            </ul>
          )}

          <div className="nav-actions">
            {/* Theme Toggle */}
            <button className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle Theme">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Authentications CTAs */}
            {currentPage === 'landing' && (
              <>
                <button className="btn btn-secondary nav-login-btn" onClick={() => navigateToAuth('login')}>
                  Sign In
                </button>
                <button className="btn btn-primary nav-signup-btn" onClick={() => navigateToAuth('signup')}>
                  Get Started
                </button>
              </>
            )}

            {currentPage === 'auth' && (
              <button className="btn btn-outline-green" onClick={() => setAuthView(prev => prev === 'login' ? 'signup' : 'login')}>
                {authView === 'login' ? 'Create Account' : 'Sign In'}
              </button>
            )}

            {currentPage === 'onboarding' && (
              <button className="btn btn-secondary" onClick={handleLogout} style={{ fontSize: '0.85rem' }}>
                Cancel
              </button>
            )}

            {currentPage === 'dashboard' && (
              <button className="btn btn-secondary" onClick={handleLogout} style={{ fontSize: '0.85rem' }}>
                Sign Out
              </button>
            )}

            {/* Mobile Menu Icon */}
            {currentPage === 'landing' && (
              <button 
                className="mobile-menu-btn" 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle Menu"
              >
                <Menu size={24} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Page Layout */}
      <main className="main-content">
        {currentPage === 'landing' && (
          <LandingPage onGetStarted={() => navigateToAuth('signup')} onLogin={() => navigateToAuth('login')} />
        )}
        
        {currentPage === 'auth' && (
          <AuthScreen currentView={authView} setView={setAuthView} onAuthSuccess={handleAuthSuccess} />
        )}

        {currentPage === 'onboarding' && (
          <Onboarding onGenerateProfile={handleGenerateProfile} />
        )}

        {currentPage === 'dashboard' && userProfile && (
          <Dashboard profile={userProfile} onLogout={handleLogout} />
        )}
      </main>

      {/* Footer Section - Hide on Auth/Onboarding/Dashboard Screen for focus */}
      {currentPage === 'landing' && (
        <footer className="footer">
          <div className="footer-container">
            <div className="footer-brand">
              <a href="#" className="logo-link" onClick={(e) => { e.preventDefault(); navigateToHome(); }}>
                <Leaf className="logo-leaf" fill="currentColor" size={24} />
                <span>EarthIQ</span>
              </a>
              <p>Know Your Impact. Shape the Future. Empowering you to build a sustainable, climate-positive routine using AI insights.</p>
              <div className="footer-socials">
                <a href="#" className="footer-social-link" aria-label="Twitter">Twitter</a>
                <a href="#" className="footer-social-link" aria-label="GitHub">GitHub</a>
                <a href="#" className="footer-social-link" aria-label="LinkedIn">LinkedIn</a>
              </div>
            </div>

            <div className="footer-col">
              <h4>Product</h4>
              <ul className="footer-links">
                <li><a href="#features">Features</a></li>
                <li><a href="#impact">Simulator</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); navigateToAuth('signup'); }}>Get Started</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); navigateToAuth('login'); }}>Sign In</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Company</h4>
              <ul className="footer-links">
                <li><a href="#">About Us</a></li>
                <li><a href="#">Careers</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Legal</h4>
              <ul className="footer-links">
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
                <li><a href="#">Security</a></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} EarthIQ Inc. All rights reserved.</p>
            <div className="footer-bottom-links">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Cookies</a>
            </div>
          </div>
        </footer>
      )}
    </>
  )
}

export default App
