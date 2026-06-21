import { useState } from 'react'
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  ArrowRight,
  Leaf,
  Globe,
  Sparkles,
  Zap
} from 'lucide-react'

export default function AuthScreen({ currentView, setView, onAuthSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // Basic validation
    if (!email || !password) {
      setError('Please fill in all required fields.')
      return
    }
    if (currentView === 'signup' && !name) {
      setError('Please tell us your name.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    // Simulate database hit
    setTimeout(() => {
      setLoading(false)
      setSuccess(true)
      // Redirect after 1.5s
      setTimeout(() => {
        onAuthSuccess()
      }, 1500)
    }, 1200)
  }

  const handleGoogleSignIn = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSuccess(true)
      setTimeout(() => {
        onAuthSuccess()
      }, 1500)
    }, 1000)
  }

  return (
    <div className="auth-layout-container animate-fade-in">
      {/* Left Column: Form Card */}
      <div className="glass-card auth-form-card">
        <div className="auth-header">
          <h2>{currentView === 'login' ? 'Welcome Back' : 'Join EarthIQ'}</h2>
          <p>
            {currentView === 'login' ? (
              <>
                New to EarthIQ?{' '}
                <span className="auth-header-toggle" onClick={() => setView('signup')}>
                  Create an account
                </span>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <span className="auth-header-toggle" onClick={() => setView('login')}>
                  Sign in
                </span>
              </>
            )}
          </p>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="auth-success-message">
            {currentView === 'login' 
              ? 'Success! Preparing your sustainability dashboard...' 
              : 'Account created! Welcome to the green movement...'}
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div style={{
            padding: '12px',
            borderRadius: '8px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#f87171',
            marginBottom: '20px',
            fontSize: '0.9rem',
            textAlign: 'left'
          }}>
            {error}
          </div>
        )}

        {/* Google SSO button */}
        <button className="auth-social-btn" onClick={handleGoogleSignIn} disabled={loading || success}>
          <svg width="18" height="18" viewBox="0 0 24 24" style={{ marginRight: '8px' }}>
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.28 1.5-1.11 2.76-2.39 3.62v3h3.86c2.26-2.09 3.67-5.17 3.67-8.45z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.4v3.1C3.37 21.32 7.38 24 12 24z"/>
            <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.4a11.94 11.94 0 0 0 0 10.8l3.87-3.11z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.38 0 3.37 2.68 1.4 6.6l3.87 3.11c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-divider">
          <span>Or compile credentials</span>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Name Field (Sign Up Only) */}
          {currentView === 'signup' && (
            <div className="form-group">
              <label className="form-label" htmlFor="name-input">Full Name</label>
              <div className="input-wrapper">
                <input 
                  id="name-input"
                  type="text" 
                  placeholder="Alex Green" 
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading || success}
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <div className="input-wrapper">
              <input 
                id="email-input"
                type="email" 
                placeholder="name@domain.com" 
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading || success}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Password</label>
            <div className="input-wrapper">
              <input 
                id="password-input"
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••" 
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading || success}
              />
              <button 
                type="button" 
                className="input-icon-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Auth options: Remember Me & Forgot Password */}
          <div className="auth-options">
            <label className="remember-me-label">
              <input 
                type="checkbox" 
                className="checkbox-input"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading || success}
              />
              Remember Me
            </label>
            <a href="#" className="forgot-password-link" onClick={(e) => { e.preventDefault(); alert('Reset link simulated! Please check your email inbox.'); }}>
              Forgot Password?
            </a>
          </div>

          {/* Submit button */}
          <button 
            type="submit" 
            className="btn btn-primary auth-submit-btn"
            disabled={loading || success}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="spinner" style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#fff',
                  borderRadius: '50%',
                  display: 'inline-block',
                  animation: 'orbit 1s linear infinite'
                }}></span>
                Simulating Sync...
              </span>
            ) : (
              currentView === 'login' ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>
      </div>

      {/* Right Column: Motivational Message & Features (Desktop Only) */}
      <div className="auth-info-panel">
        <div className="auth-nature-backdrop glass-card">
          <div className="auth-info-icon-grid">
            <div className="auth-mini-icon-card">
              <Globe size={20} />
              <span>Carbon Track</span>
            </div>
            <div className="auth-mini-icon-card">
              <Sparkles size={20} />
              <span>AI Insights</span>
            </div>
            <div className="auth-mini-icon-card">
              <Zap size={20} />
              <span>Daily Tasks</span>
            </div>
          </div>

          <p className="auth-motivation-quote">
            "Every small action counts. Start your sustainability journey with EarthIQ today."
          </p>
          <span className="auth-motivation-author">— The EarthIQ Team</span>
        </div>
      </div>
    </div>
  )
}
