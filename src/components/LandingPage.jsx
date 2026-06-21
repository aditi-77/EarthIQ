import { useState } from 'react'
import { 
  Cpu, 
  BarChart3, 
  Sparkles, 
  Zap, 
  Target, 
  Compass, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Trees, 
  Car, 
  Star,
  Users,
  Eye,
  TrendingDown
} from 'lucide-react'

export default function LandingPage({ onGetStarted, onLogin }) {
  // Simulator State
  const [diet, setDiet] = useState(2) // 0: Meat heavy, 1: Balanced, 2: Vegetarian, 3: Vegan
  const [driveDistance, setDriveDistance] = useState(100) // weekly miles
  const [greenEnergy, setGreenEnergy] = useState(30) // percentage of energy from renewable sources

  const getDietLabel = (val) => {
    switch(val) {
      case 0: return 'Meat Heavy'
      case 1: return 'Balanced'
      case 2: return 'Vegetarian'
      case 3: return 'Vegan'
      default: return 'Balanced'
    }
  }

  // Carbon Emission Calculation (Rough estimate to show interactive feedback)
  // Base emission parameters (lbs CO2 per week)
  const dietEmission = [60, 45, 25, 10][diet]
  const transportEmission = driveDistance * 0.9 // ~0.9 lbs per mile for gas cars
  const energyEmission = 80 * (1 - greenEnergy / 100) // ~80 lbs base, reduced by green energy usage
  
  const totalWeeklyFootprint = Math.round(dietEmission + transportEmission + energyEmission)
  
  // Calculate savings compared to baseline (Worst scenario: Meat Heavy, 250 miles drive, 0% green energy)
  const worstCase = 60 + (250 * 0.9) + 80 // 365 lbs
  const savedLbs = Math.max(0, worstCase - totalWeeklyFootprint)
  const annualSavedTons = ((savedLbs * 52) / 2000).toFixed(1)
  
  // Equivalents
  const treesPlanted = Math.round(annualSavedTons * 45) // ~45 trees absorb 1 ton of CO2 in a year
  const carOffRoadDays = Math.round(annualSavedTons * 80) // car emission equivalent

  return (
    <div className="landing-page animate-fade-in">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="hero-text-content animate-slide-up">
          <div className="hero-badge">
            <Sparkles size={14} />
            <span>AI-Powered Earth Intelligence</span>
          </div>
          <h1 className="hero-headline">
            Understand Your Carbon Footprint with AI.
          </h1>
          <p className="hero-subheading">
            EarthIQ learns your habits, estimates your environmental impact, and provides personalized recommendations to help you build a more sustainable lifestyle.
          </p>
          <div className="hero-ctas">
            <button className="btn btn-primary" onClick={onGetStarted}>
              Get Started Free <ArrowRight size={16} />
            </button>
            <a href="#features" className="btn btn-secondary">
              Learn More
            </a>
          </div>
        </div>

        <div className="hero-visual-content">
          <div className="globe-container">
            <div className="globe-outer-ring"></div>
            <div className="globe-inner-ring"></div>
            <div className="globe-core">
              {/* Abstract AI nodes/constellations floating on the green globe */}
              <div className="globe-ai-node" style={{ top: '25%', left: '30%' }}></div>
              <div className="globe-ai-node" style={{ top: '60%', left: '20%', animationDelay: '0.5s' }}></div>
              <div className="globe-ai-node" style={{ top: '40%', left: '70%', animationDelay: '1s' }}></div>
              <div className="globe-ai-node" style={{ top: '75%', left: '65%', animationDelay: '1.5s' }}></div>
              <div className="globe-ai-node" style={{ top: '15%', left: '55%', animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key Features Section */}
      <section id="features" className="section-wrapper">
        <div className="section-header">
          <span className="section-title-badge">Intelligence</span>
          <h2 className="section-title">Designed for Action, Powered by AI</h2>
          <p className="section-description">
            Carbon tracking shouldn't feel like math class. EarthIQ provides a simple, modern toolkit to automate your sustainability.
          </p>
        </div>

        <div className="features-grid">
          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper">
              <Cpu size={24} />
            </div>
            <h3>🤖 AI Personal Tracking</h3>
            <p>Automatically analyzes your patterns, utility statements, and commute reports to log emissions without effort.</p>
          </div>

          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper">
              <BarChart3 size={24} />
            </div>
            <h3>📊 Intelligent Analytics</h3>
            <p>Clean, high-fidelity impact charts break down where every single pound of CO2 originates, visually detailing trends.</p>
          </div>

          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper">
              <Sparkles size={24} />
            </div>
            <h3>🌱 Tailored Recommendations</h3>
            <p>Receive weekly, personalized AI tips directly aligned with your food choices, transit habits, and energy consumption.</p>
          </div>

          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper">
              <Zap size={24} />
            </div>
            <h3>⚡ One-Tap Daily Check-ins</h3>
            <p>Log a meatless lunch or an EV trip with a single tap. Micro-interactions reward progress and build accountability.</p>
          </div>

          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper">
              <Target size={24} />
            </div>
            <h3>🎯 Carbon Reduction Goals</h3>
            <p>Establish structured, achievable goals. Earn badges, track green streaks, and unlock real-world conservation funding.</p>
          </div>

          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper">
              <Compass size={24} />
            </div>
            <h3>🔮 What-If Simulator</h3>
            <p>Instantly model lifestyle modifications. Predict savings, visualize equivalents, and see your future impact in seconds.</p>
          </div>
        </div>
      </section>

      {/* 3. Interactive What-If Simulator */}
      <section id="impact" className="section-wrapper">
        <div className="section-header">
          <span className="section-title-badge">Simulator</span>
          <h2 className="section-title">Model Your Sustainability Impact</h2>
          <p className="section-description">
            Drag the sliders below to simulate adjustments to your routine. See how minor revisions build monumental offsets.
          </p>
        </div>

        <div className="simulator-container">
          <div className="simulator-controls">
            {/* Slider 1: Diet */}
            <div className="slider-group">
              <div className="slider-header">
                <span className="slider-label">🥗 Diet Habits</span>
                <span className="slider-value">{getDietLabel(diet)}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="3" 
                value={diet} 
                onChange={(e) => setDiet(parseInt(e.target.value))} 
                className="range-slider" 
              />
            </div>

            {/* Slider 2: Drive Distance */}
            <div className="slider-group">
              <div className="slider-header">
                <span className="slider-label">🚗 Weekly Driving</span>
                <span className="slider-value">{driveDistance} miles</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="300" 
                step="10"
                value={driveDistance} 
                onChange={(e) => setDriveDistance(parseInt(e.target.value))} 
                className="range-slider" 
              />
            </div>

            {/* Slider 3: Renewable Energy */}
            <div className="slider-group">
              <div className="slider-header">
                <span className="slider-label">⚡ Renewable Home Energy</span>
                <span className="slider-value">{greenEnergy}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="5"
                value={greenEnergy} 
                onChange={(e) => setGreenEnergy(parseInt(e.target.value))} 
                className="range-slider" 
              />
            </div>
          </div>

          <div className="simulator-results">
            <div className="results-header">
              <h4>Projected Annual Offset</h4>
              <div className="impact-metric">
                <span className="impact-metric-value">{annualSavedTons}</span>
                <span className="impact-metric-unit"> Tons of CO₂ Saved / Year</span>
              </div>
              <p className="section-description">
                Your estimated weekly carbon footprint would be <strong>{totalWeeklyFootprint} lbs CO₂</strong>.
              </p>
            </div>

            <div className="impact-equivalents">
              <div className="eq-item">
                <div className="eq-icon">
                  <Trees size={20} />
                </div>
                <div className="eq-data">
                  <span className="eq-value">{treesPlanted}</span>
                  <span className="eq-label">Trees Planted</span>
                </div>
              </div>

              <div className="eq-item">
                <div className="eq-icon">
                  <Car size={20} />
                </div>
                <div className="eq-data">
                  <span className="eq-value">{carOffRoadDays}</span>
                  <span className="eq-label">Days Off Road</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Why EarthIQ Section */}
      <section id="why-us" className="section-wrapper">
        <div className="why-layout">
          <div className="why-features">
            <span className="section-title-badge">Why EarthIQ</span>
            <h2 className="section-title">The Sustainability Companion That Understands You</h2>
            
            <div className="why-feature-item">
              <div className="why-feature-icon">
                <Compass size={20} />
              </div>
              <div className="why-feature-text">
                <h4>Smart Automation</h4>
                <p>No tedious receipt typing. EarthIQ syncs to your smart devices and transit accounts to build a precise carbon profile automatically.</p>
              </div>
            </div>

            <div className="why-feature-item">
              <div className="why-feature-icon">
                <TrendingDown size={20} />
              </div>
              <div className="why-feature-text">
                <h4>Emissions Explanation</h4>
                <p>Know exactly where and why. We map energy sources, travel paths, and dining footprints into clean, transparent visual insights.</p>
              </div>
            </div>

            <div className="why-feature-item">
              <div className="why-feature-icon">
                <CheckCircle2 size={20} />
              </div>
              <div className="why-feature-text">
                <h4>Practical, Meaningful Action</h4>
                <p>Receive small, zero-cost adjustments (like unplugging standby electronics) that yield massive structural footprints cuts.</p>
              </div>
            </div>

            <div className="why-feature-item">
              <div className="why-feature-icon">
                <ShieldCheck size={20} />
              </div>
              <div className="why-feature-text">
                <h4>Privacy-First Ethics</h4>
                <p>Your data stays completely yours. We secure and encrypt your energy, utility, and transit inputs with military-grade safety protocols.</p>
              </div>
            </div>
          </div>

          <div className="why-visual-panel">
            {/* Elegant glassmorphic dashboard preview mockup */}
            <div className="why-glass-mockup">
              <div className="mockup-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }}></span>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#eab308' }}></span>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e' }}></span>
                </div>
                <span className="mockup-pill">ECO PROFILE</span>
              </div>
              <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Current Eco IQ Rating</span>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-emerald)', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  842 <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>/ 1000</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="mockup-item">
                  <div className="mockup-item-left">
                    <span className="mockup-dot"></span>
                    <span style={{ fontSize: '0.9rem' }}>Plant-Based Meals</span>
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>+45 pts</span>
                </div>
                <div className="mockup-item">
                  <div className="mockup-item-left">
                    <span className="mockup-dot cyan"></span>
                    <span style={{ fontSize: '0.9rem' }}>Smart Thermostat Sync</span>
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>+60 pts</span>
                </div>
                <div className="mockup-item">
                  <div className="mockup-item-left">
                    <span className="mockup-dot muted"></span>
                    <span style={{ fontSize: '0.9rem' }}>Carpooling Logs</span>
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>+30 pts</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Statistics Section */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-number">98.4%</span>
            <span className="stat-label">Automation Accuracy</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">4.8M</span>
            <span className="stat-label">Habits Logged</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">45k+</span>
            <span className="stat-label">Active Green Streaks</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">12,400T</span>
            <span className="stat-label">Carbon Offset Tracked</span>
          </div>
        </div>
      </section>

      {/* 6. Testimonials Section */}
      <section id="testimonials" className="section-wrapper">
        <div className="section-header">
          <span className="section-title-badge">Reviews</span>
          <h2 className="section-title">What Our Eco Champions Say</h2>
          <p className="section-description">
            Join thousands of individuals reshaping their daily habits and protecting our environment.
          </p>
        </div>

        <div className="testimonials-slider">
          <div className="glass-card testimonial-card">
            <div className="testimonial-rating">
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
            </div>
            <p className="testimonial-quote">
              "EarthIQ changed how I see my routine. I didn't realize how much carbon my simple drive to the market was adding. The AI suggestions are incredibly easy to stick to."
            </p>
            <div className="testimonial-user">
              <div className="testimonial-avatar">SA</div>
              <div className="testimonial-meta">
                <h5>Sarah Adams</h5>
                <span>Sustainability Coordinator</span>
              </div>
            </div>
          </div>

          <div className="glass-card testimonial-card">
            <div className="testimonial-rating">
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
            </div>
            <p className="testimonial-quote">
              "The interface is so clean, it feels like using Stripe or Apple Health. The what-if simulator was eye-opening. Toggling minor changes actually feels exciting!"
            </p>
            <div className="testimonial-user">
              <div className="testimonial-avatar">MD</div>
              <div className="testimonial-meta">
                <h5>Marcus Diaz</h5>
                <span>Lead UX Designer</span>
              </div>
            </div>
          </div>

          <div className="glass-card testimonial-card">
            <div className="testimonial-rating">
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
            </div>
            <p className="testimonial-quote">
              "I love the privacy-first approach. My commuter stats sync via API, but I remain in total control. The streak system actually keeps me walking instead of driving."
            </p>
            <div className="testimonial-user">
              <div className="testimonial-avatar">EL</div>
              <div className="testimonial-meta">
                <h5>Elena Lindqvist</h5>
                <span>Environmental Scientist</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA / Newsletter Banner Section */}
      <section className="cta-banner-wrapper">
        <div className="cta-banner-card glass-card">
          <div className="cta-banner-content">
            <h2>Shape the Future of Our Planet Today</h2>
            <p>Join our climate-action community. Sign up for EarthIQ and get immediate access to personalized AI sustainability guidelines.</p>
            <div className="newsletter-form">
              <input type="email" placeholder="Enter your email" className="newsletter-input" />
              <button className="btn btn-primary" onClick={onGetStarted}>Join Now</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
