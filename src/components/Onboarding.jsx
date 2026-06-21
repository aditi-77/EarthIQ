import { useState, useEffect, useRef } from 'react'
import { 
  Leaf, 
  Home, 
  Car, 
  Bike, 
  Footprints, 
  Train, 
  Briefcase, 
  Plus, 
  Minus,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Check
} from 'lucide-react'

export default function Onboarding({ onGenerateProfile }) {
  const [messages, setMessages] = useState([])
  const [step, setStep] = useState(0) // 0: Welcome, 1: Home Type, 2: Household Size, 3: Transport, 4: Commute Distance, 5: AC Usage, 6: Diet, 7: Meat Follow-up, 8: Summary
  const [typing, setTyping] = useState(false)
  const chatHistoryRef = useRef(null)

  // Onboarding responses state
  const [homeType, setHomeType] = useState('')
  const [householdSize, setHouseholdSize] = useState(1)
  const [transportMode, setTransportMode] = useState('')
  const [commuteDistance, setCommuteDistance] = useState(15) // default 15 miles
  const [acUsageLevel, setAcUsageLevel] = useState('')
  const [dietType, setDietType] = useState('')
  const [eatMeatDaily, setEatMeatDaily] = useState(null) // null, 'Yes', 'No'
  const [enableCheckins, setEnableCheckins] = useState(true)

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight
    }
  }, [messages, typing])

  // Initialize Welcome Message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome-1',
        sender: 'ai',
        text: "Hi there! I'm EcoBot, your AI sustainability guide. 🌍\nLet's build a personal baseline of your carbon footprint so we can customize your daily habits dashboard."
      },
      {
        id: 'welcome-2',
        sender: 'ai',
        text: "EarthIQ uses smart baseline calculations to minimize manual entry. Ready to start? It takes under 90 seconds."
      }
    ])
  }, [])

  // Simulated AI response helper
  const triggerAIResponse = (text, nextStep, delay = 800) => {
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages(prev => [...prev, {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text
      }])
      setStep(nextStep)
    }, delay)
  }

  const handleStart = () => {
    // Add user click to messages
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: "Start Onboarding 🚀"
    }])
    
    // Trigger AI response for home type
    triggerAIResponse("Great! Let's start with your living environment. What best describes your home?", 1)
  }

  const handleHomeTypeSelect = (type) => {
    setHomeType(type)
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: `I live in a ${type}.`
    }])

    triggerAIResponse(`Understood, a ${type.toLowerCase()}. Next: including yourself, how many people live with you?`, 2)
  }

  const handleHouseholdSizeConfirm = () => {
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: `${householdSize} person(s) in household.`
    }])

    triggerAIResponse("Excellent. Now let's check your transportation habits. How do you usually travel for work or errands?", 3)
  }

  const handleTransportSelect = (mode) => {
    setTransportMode(mode)
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: `I travel mostly by ${mode}.`
    }])

    // Walk / WFH don't need distance queries
    if (mode === 'Walk/Bike' || mode === 'Work from home') {
      triggerAIResponse("Wonderful, low-emission choices! Now, do you use an air conditioner regularly at home?", 5)
    } else {
      triggerAIResponse(`Got it. For your commutes using ${mode.toLowerCase()}, what is your rough daily travel distance?`, 4)
    }
  }

  const handleDistanceConfirm = () => {
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: `Roughly ${commuteDistance} miles daily.`
    }])

    triggerAIResponse("Got it. Let's talk energy next. Do you use an air conditioner regularly at home?", 5)
  }

  const handleACUsageSelect = (level) => {
    setAcUsageLevel(level)
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: `AC usage: ${level}.`
    }])

    triggerAIResponse("Almost done! What best describes your general diet pattern?", 6)
  }

  const handleDietSelect = (type) => {
    setDietType(type)
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: `My diet is ${type.toLowerCase()}.`
    }])

    // If Mostly vegetarian, skip follow-up meat query
    if (type === 'Mostly Vegetarian') {
      triggerAIResponse("Fantastic! Vegetarian diets have a highly positive impact. Let me summarize your carbon profile details.", 8)
    } else {
      triggerAIResponse("Got it. Do you eat meat (red meat or poultry) on a daily basis?", 7)
    }
  }

  const handleMeatConfirm = (value) => {
    setEatMeatDaily(value)
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: `Do I eat meat daily? ${value}.`
    }])

    triggerAIResponse("Perfect, thank you! I have compiled your baseline inputs. Let's confirm details.", 8)
  }

  const handleGenerateClick = () => {
    // Generate carbon profile object
    const profile = {
      home_type: homeType,
      household_size: householdSize,
      transport_mode: transportMode,
      commute_distance: (transportMode === 'Walk/Bike' || transportMode === 'Work from home') ? 0 : commuteDistance,
      ac_usage_level: acUsageLevel,
      diet_type: dietType,
      eat_meat_daily: eatMeatDaily,
      enable_checkins: enableCheckins
    }
    onGenerateProfile(profile)
  }

  // Get icons for choices
  const getHomeIcon = (type) => {
    switch(type) {
      case 'Apartment': return <Home size={18} />
      case 'House': return <Home size={18} fill="currentColor" />
      case 'Hostel': return <Briefcase size={18} />
      case 'Shared': return <Briefcase size={18} />
      default: return <Home size={18} />
    }
  }

  const getTransportIcon = (mode) => {
    switch(mode) {
      case 'Car': return <Car size={18} />
      case 'Bike/Public transit': return <Train size={18} />
      case 'Walk/Bike': return <Footprints size={18} />
      case 'Work from home': return <Briefcase size={18} />
      default: return <Car size={18} />
    }
  }

  return (
    <div className="onboarding-wrapper">
      <div className="glass-card chat-container">
        {/* Chat Header */}
        <div className="chat-header">
          <div className="chat-bot-avatar">
            <Leaf size={22} fill="currentColor" />
          </div>
          <div className="chat-header-text">
            <h3>EcoBot Onboarding</h3>
            <p>EarthIQ Carbon Analyst • Active</p>
          </div>
        </div>

        {/* Chat History Area */}
        <div className="chat-history" ref={chatHistoryRef}>
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-message ${msg.sender}`}>
              <div className={`chat-avatar-small ${msg.sender}`}>
                {msg.sender === 'ai' ? <Leaf size={14} fill="currentColor" /> : <Check size={14} />}
              </div>
              <div className="message-bubble">
                {msg.text.split('\n').map((para, i) => (
                  <p key={i} style={{ marginBottom: i < msg.text.split('\n').length - 1 ? '8px' : 0 }}>
                    {para}
                  </p>
                ))}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {typing && (
            <div className="chat-message ai">
              <div className="chat-avatar-small ai">
                <Leaf size={14} fill="currentColor" />
              </div>
              <div className="message-bubble" style={{ padding: '8px 12px' }}>
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Options Pane based on Step */}
        <div className="options-pane">
          {/* Step 0: Welcome CTA */}
          {step === 0 && (
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleStart}>
              Start Onboarding <ChevronRight size={16} />
            </button>
          )}

          {/* Step 1: Home Type Selection */}
          {step === 1 && !typing && (
            <div className="card-grid">
              {['Apartment', 'House', 'Hostel', 'Shared'].map((type) => (
                <button 
                  key={type} 
                  className={`card-choice ${homeType === type ? 'selected' : ''}`}
                  onClick={() => handleHomeTypeSelect(type)}
                >
                  <span className="card-choice-icon">{getHomeIcon(type)}</span>
                  <span>{type}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Household Size Selection */}
          {step === 2 && !typing && (
            <div>
              <div className="quantity-selector">
                <button 
                  className="qty-btn" 
                  onClick={() => setHouseholdSize(prev => Math.max(1, prev - 1))}
                  aria-label="Decrease household size"
                >
                  <Minus size={16} />
                </button>
                <span className="qty-display">{householdSize}</span>
                <button 
                  className="qty-btn" 
                  onClick={() => setHouseholdSize(prev => Math.min(10, prev + 1))}
                  aria-label="Increase household size"
                >
                  <Plus size={16} />
                </button>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '14px', textAlign: 'center' }}>
                Includes family members, roommates, or flatmates.
              </p>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleHouseholdSizeConfirm}>
                Confirm Size
              </button>
            </div>
          )}

          {/* Step 3: Travel Selection */}
          {step === 3 && !typing && (
            <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {[
                { label: 'Car', val: 'Car' },
                { label: 'Bike/Transit', val: 'Bike/Public transit' },
                { label: 'Walk/Bike', val: 'Walk/Bike' },
                { label: 'Work from home', val: 'Work from home' }
              ].map((item) => (
                <button 
                  key={item.val} 
                  className={`card-choice ${transportMode === item.val ? 'selected' : ''}`}
                  onClick={() => handleTransportSelect(item.val)}
                  style={{ padding: '12px 8px' }}
                >
                  <span className="card-choice-icon">{getTransportIcon(item.val)}</span>
                  <span style={{ fontSize: '0.8rem' }}>{item.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 4: Commute Distance Slider */}
          {step === 4 && !typing && (
            <div className="slider-group">
              <div className="slider-header" style={{ marginBottom: '8px' }}>
                <span className="slider-label">🚗 Daily Travel (miles)</span>
                <span className="slider-value" style={{ fontWeight: 700 }}>{commuteDistance} miles</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="100" 
                value={commuteDistance} 
                onChange={(e) => setCommuteDistance(parseInt(e.target.value))} 
                className="range-slider" 
                style={{ marginBottom: '16px' }}
              />
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleDistanceConfirm}>
                Confirm Distance
              </button>
            </div>
          )}

          {/* Step 5: AC Usage Selection */}
          {step === 5 && !typing && (
            <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {[
                'No AC regular use',
                'Yes (<2h/day)',
                'Yes (2–5h/day)',
                'Yes (>5h/day)'
              ].map((lvl) => (
                <button 
                  key={lvl} 
                  className="card-choice"
                  onClick={() => handleACUsageSelect(lvl)}
                  style={{ padding: '12px 6px' }}
                >
                  <span style={{ fontSize: '0.8rem', textAlign: 'center' }}>{lvl}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 6: Diet Selection */}
          {step === 6 && !typing && (
            <div className="card-grid">
              {['Mostly Vegetarian', 'Mixed', 'Mostly Non-Vegetarian'].map((type) => (
                <button 
                  key={type} 
                  className="card-choice"
                  onClick={() => handleDietSelect(type)}
                  style={{ padding: '14px 6px' }}
                >
                  <span style={{ fontSize: '0.78rem', textAlign: 'center' }}>{type}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 7: Meat Follow-up (Daily) */}
          {step === 7 && !typing && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1, borderColor: 'var(--color-emerald)' }} 
                onClick={() => handleMeatConfirm('Yes')}
              >
                Yes, daily
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1 }} 
                onClick={() => handleMeatConfirm('No')}
              >
                No, occasionally
              </button>
            </div>
          )}

          {/* Step 8: Onboarding Summary & Generation */}
          {step === 8 && !typing && (
            <div className="summary-container animate-slide-up">
              <div className="glass-card" style={{ padding: '16px', background: 'rgba(0,0,0,0.2)', marginBottom: '14px' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  AI Summary Confirmation
                </h4>
                <div className="summary-item">
                  <span className="summary-label">Living space</span>
                  <span className="summary-val">{homeType} ({householdSize} people)</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Primary transit</span>
                  <span className="summary-val">
                    {transportMode} 
                    {transportMode !== 'Walk/Bike' && transportMode !== 'Work from home' && ` (~${commuteDistance}mi)`}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Air conditioner</span>
                  <span className="summary-val">{acUsageLevel}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Diet style</span>
                  <span className="summary-val">{dietType} {eatMeatDaily && `(Meat: ${eatMeatDaily})`}</span>
                </div>
              </div>

              <div className="confirm-options">
                <label className="checkbox-row">
                  <input 
                    type="checkbox" 
                    className="checkbox-input" 
                    checked={enableCheckins}
                    onChange={(e) => setEnableCheckins(e.target.checked)}
                  />
                  Enable daily AI check-ins (recommended)
                </label>
                
                <button className="btn btn-primary" style={{ width: '100%', padding: '14px' }} onClick={handleGenerateClick}>
                  <Sparkles size={16} /> Generate My Carbon Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
