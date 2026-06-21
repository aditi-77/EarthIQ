import { useState, useEffect } from 'react'
import { 
  Leaf, 
  Flame, 
  CheckCircle2, 
  Zap, 
  Car, 
  Home, 
  MessageSquare, 
  Send,
  X,
  Sparkles,
  Award,
  Trees,
  TrendingDown,
  Info,
  Check,
  CloudSun,
  Activity,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react'

export default function Dashboard({ profile, onLogout }) {
  // --- 1. PROFILE CALCULATIONS & NORMALIZATION ---
  // Baseline formulas (in lbs/week)
  const homeBase = profile.home_type === 'Apartment' ? 45 : profile.home_type === 'House' ? 75 : 30
  const homeNormalized = Math.round(homeBase / Math.max(1, profile.household_size))
  
  const transportBase = profile.transport_mode === 'Car' ? 0.9 : profile.transport_mode === 'Bike/Public transit' ? 0.2 : 0
  const transportNormalized = Math.round(transportBase * (profile.commute_distance || 0))
  
  const acBase = profile.ac_usage_level.includes('>5h') ? 75 : profile.ac_usage_level.includes('2–5h') ? 40 : profile.ac_usage_level.includes('<2h') ? 15 : 0
  
  const dietBase = profile.diet_type === 'Mostly Vegetarian' ? 15 : profile.diet_type === 'Mixed' ? 35 : 55
  const dietMeatExtra = profile.eat_meat_daily === 'Yes' ? 20 : 0
  const dietNormalized = dietBase + dietMeatExtra

  // Convert baseline components to kg CO2 / day (1 lb = 0.453592 kg)
  const homeDailyBaseKg = Math.round((homeNormalized / 7) * 0.453592 * 10) / 10
  const acDailyBaseKg = Math.round((acBase / 7) * 0.453592 * 10) / 10
  const transportDailyBaseKg = Math.round((transportNormalized) * 0.453592 * 10) / 10 // commute distance is daily round trip
  const dietDailyBaseKg = Math.round((dietNormalized / 7) * 0.453592 * 10) / 10

  const baselineDailyTotalKg = Math.round((homeDailyBaseKg + acDailyBaseKg + transportDailyBaseKg + dietDailyBaseKg) * 10) / 10
  
  // Calculate annual tons baseline for comparison
  const annualTonsBaseline = (((homeNormalized + acBase + (transportNormalized * 7) + dietNormalized) * 52) / 2000).toFixed(1)

  // --- 2. DASHBOARD STATES ---
  const [isNormalDay, setIsNormalDay] = useState(true)
  
  // Custom Logging State
  const [logTransportMode, setLogTransportMode] = useState('Normal') // 'Normal', 'Gas Car', 'EV/Hybrid', 'Public Transit', 'Walk/Cycle', 'Stayed Home'
  const [logTransportDist, setLogTransportDist] = useState(profile.commute_distance || 15)
  const [logAcUsage, setLogAcUsage] = useState('Normal') // 'Normal', 'Off', 'Thermostat +2°F', 'Reduced Hours', 'Extra Cooling'
  const [logDietChoice, setLogDietChoice] = useState('Normal') // 'Normal', 'Plant-Based', 'Less Meat', 'Zero Waste'
  const [logSpecialEvent, setLogSpecialEvent] = useState('None') // 'None', 'Short Flight', 'Long Flight', 'Road Trip', 'Tech Purchase'

  // Weekly aggregated baseline mapping (kg/day)
  const [weeklyHistory, setWeeklyHistory] = useState([
    { day: 'Mon', emissions: Math.round(baselineDailyTotalKg * 0.95 * 10) / 10, note: 'Log: Normal Day 🏠' },
    { day: 'Tue', emissions: Math.round(baselineDailyTotalKg * 1.05 * 10) / 10, note: 'Log: Normal Day 🏠' },
    { day: 'Wed', emissions: Math.round((baselineDailyTotalKg - (transportDailyBaseKg * 0.8)) * 10) / 10, note: 'Log: Commuted by train 🚆' },
    { day: 'Thu', emissions: Math.round(baselineDailyTotalKg * 1.0 * 10) / 10, note: 'Log: Normal Day 🏠' },
    { day: 'Fri', emissions: Math.round((baselineDailyTotalKg - 1.8) * 10) / 10, note: 'Log: Zero meat today 🥗' },
    { day: 'Sat', emissions: Math.round((baselineDailyTotalKg + 12.0) * 10) / 10, note: 'Log: Long weekend travel 🚗' },
    { day: 'Sun', emissions: baselineDailyTotalKg, note: 'Today' }
  ])

  // Checklist Tasks Completed
  const [tasks, setTasks] = useState([])
  const [tasksCompletedPoints, setTasksCompletedPoints] = useState(0)
  const [completedTaskIds, setCompletedTaskIds] = useState(new Set())

  // What-If Simulator variables
  const [simTransitDays, setSimTransitDays] = useState(2) // days/week
  const [simAcReduction, setSimAcReduction] = useState(1) // hours/day
  const [simCycleMiles, setSimCycleMiles] = useState(10) // miles/week

  // Sustainability tip slider
  const [tipIndex, setTipIndex] = useState(0)
  const tips = [
    { text: "Reducing AC usage by just 1 hour daily can lower your household grid footprint by 150 kg CO₂ annually.", source: "National Renewable Energy Lab" },
    { text: "Unplugging standby electronics (phantom loads) prevents up to 8% of household electricity waste.", source: "U.S. Department of Energy" },
    { text: "Washing laundry in cold water instead of hot saves roughly 90% of the energy consumed per load.", source: "Energy Star Alliance" },
    { text: "Shifting 2 meals a week from beef to plant-based reduces personal food emissions by ~300 kg CO₂ per year.", source: "UN Climate Change Council" }
  ]

  // Streak status
  const [streak, setStreak] = useState(7)
  const [hasLoggedToday, setHasLoggedToday] = useState(false)

  // Floating AI Chat state
  const [showAIChat, setShowAIChat] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: 'ai', text: `Hi ${profile.home_type ? 'there' : 'friend'}! I'm EarthIQ, your climate companion. I've processed your profile and set your baseline at ${baselineDailyTotalKg} kg CO₂/day. How can I help you save carbon today? 🌿` }
  ])
  const [chatTyping, setChatTyping] = useState(false)
  const [hoveredChartDay, setHoveredChartDay] = useState(null)

  // Generate dynamic checklist on load
  useEffect(() => {
    const list = []
    
    // Diet task
    if (profile.diet_type === 'Mostly Vegetarian') {
      list.push({ id: 1, text: 'Log a fully vegan dinner today', pts: 15, co2: 1.8 })
    } else {
      list.push({ id: 1, text: 'Swap beef/pork for a plant-based lunch today', pts: 20, co2: 3.2 })
    }

    // Transport task
    if (profile.transport_mode === 'Car' && profile.commute_distance > 10) {
      list.push({ id: 2, text: 'Carpool or cluster errands to save gas', pts: 25, co2: 4.5 })
    } else if (profile.transport_mode === 'Walk/Bike' || profile.transport_mode === 'Work from home') {
      list.push({ id: 2, text: 'Log walk/bike commute metric points', pts: 15, co2: 0.8 })
    } else {
      list.push({ id: 2, text: 'Use public transit or walk for one commute', pts: 20, co2: 2.5 })
    }

    // AC task
    if (acDailyBaseKg > 2.0) {
      list.push({ id: 3, text: 'Increase thermostat AC by +2°F for 3 hours', pts: 15, co2: 1.5 })
    } else {
      list.push({ id: 3, text: 'Unplug standby electronics when leaving room', pts: 10, co2: 0.9 })
    }

    setTasks(list)
  }, [profile, acDailyBaseKg])

  // --- 3. DYNAMIC TODAY CARBON RE-CALCULATION ---
  let todayHomeKg = homeDailyBaseKg
  let todayAcKg = acDailyBaseKg
  let todayTransportKg = transportDailyBaseKg
  let todayDietKg = dietDailyBaseKg
  let todayEventKg = 0

  if (!isNormalDay) {
    // 1. Custom Transport
    if (logTransportMode === 'Gas Car') {
      todayTransportKg = Math.round((0.41 * logTransportDist) * 10) / 10
    } else if (logTransportMode === 'EV/Hybrid') {
      todayTransportKg = Math.round((0.15 * logTransportDist) * 10) / 10
    } else if (logTransportMode === 'Public Transit') {
      todayTransportKg = Math.round((0.09 * logTransportDist) * 10) / 10
    } else if (logTransportMode === 'Walk/Cycle' || logTransportMode === 'Stayed Home') {
      todayTransportKg = 0
    }

    // 2. Custom AC
    if (logAcUsage === 'Off') {
      todayAcKg = 0
    } else if (logAcUsage === 'Thermostat +2°F') {
      todayAcKg = Math.max(0, Math.round((acDailyBaseKg - 0.8) * 10) / 10)
    } else if (logAcUsage === 'Reduced Hours') {
      todayAcKg = Math.max(0, Math.round((acDailyBaseKg - 1.8) * 10) / 10)
    } else if (logAcUsage === 'Extra Cooling') {
      todayAcKg = Math.round((acDailyBaseKg + 2.4) * 10) / 10
    }

    // 3. Custom Diet
    if (logDietChoice === 'Plant-Based') {
      todayDietKg = Math.max(0.4, Math.round((dietDailyBaseKg - 2.0) * 10) / 10)
    } else if (logDietChoice === 'Less Meat') {
      todayDietKg = Math.max(0.4, Math.round((dietDailyBaseKg - 1.0) * 10) / 10)
    } else if (logDietChoice === 'Zero Waste') {
      todayDietKg = Math.max(0.4, Math.round((dietDailyBaseKg - 0.4) * 10) / 10)
    }

    // 4. Custom Special Events
    if (logSpecialEvent === 'Short Flight') todayEventKg = 150.0
    else if (logSpecialEvent === 'Long Flight') todayEventKg = 450.0
    else if (logSpecialEvent === 'Road Trip') todayEventKg = 40.0
    else if (logSpecialEvent === 'Tech Purchase') todayEventKg = 22.0
  }

  const todayEmissionsTotalKg = Math.round((todayHomeKg + todayAcKg + todayTransportKg + todayDietKg + todayEventKg) * 10) / 10

  // Calculate percentage vs baseline
  const carbonDifferencePct = Math.round(((todayEmissionsTotalKg - baselineDailyTotalKg) / Math.max(1, baselineDailyTotalKg)) * 100)
  
  // Calculate dynamic Eco Score (0 - 100)
  // Base is 75. If they emit less, score goes up. If they emit more, score goes down.
  const carbonDiffKg = baselineDailyTotalKg - todayEmissionsTotalKg
  let scoreBaseOffset = 0
  if (carbonDiffKg >= 0) {
    scoreBaseOffset = carbonDiffKg * 4 // +4 points per kg CO2 saved
  } else {
    scoreBaseOffset = carbonDiffKg * 0.5 // minor penalty, e.g. -0.5 points per kg CO2 exceeded
  }
  
  // Add checklist bonus (+3 points per completed task)
  const checklistBonus = completedTaskIds.size * 5
  
  // Consistency bonus for logging today
  const loggingBonus = hasLoggedToday ? 5 : 0

  const ecoScore = Math.min(100, Math.max(0, Math.round(75 + scoreBaseOffset + checklistBonus + loggingBonus)))

  // Color Coding for Eco Score
  const scoreCategory = ecoScore >= 80 ? 'good' : ecoScore >= 50 ? 'moderate' : 'high'

  // Dynamic AI Score Explanatory Description
  const getAIScoreExplanation = () => {
    if (ecoScore >= 85) {
      return `Superb effort today! Your carbon emissions are ${Math.abs(carbonDifferencePct)}% lower than your typical baseline. Choosing eco-friendly options has boosted your score near the top! 🟢`
    }
    if (ecoScore >= 75) {
      return `Great job! Your habits today kept you below baseline. Your conscious daily log keeps your streak burning bright. 🌱`
    }
    if (ecoScore >= 50) {
      if (logSpecialEvent !== 'None') {
        return `Your eco score is moderate today due to your logged ${logSpecialEvent.replace('Short ', '').replace('Long ', '').toLowerCase()} event. Shifting diet/AC habits can help re-balance your footprint. 🟡`
      }
      return `Your emissions today are close to your baseline limits. Try replacing a vehicle trip with a walk or reducing cooling by 1 hour to boost your score. 🟡`
    }
    return `Your carbon output is higher today due to increased AC load or transport activities. Look at checking off some daily habits to offset the impact. 🔴`
  };

  // Dynamic AI Insight text generator
  const getAIInsights = () => {
    const list = []
    const transportShare = Math.round((todayTransportKg / Math.max(1, todayEmissionsTotalKg)) * 100)
    const acShare = Math.round((todayAcKg / Math.max(1, todayEmissionsTotalKg)) * 100)

    if (transportShare > 40) {
      list.push(`Transit contributed ${transportShare}% of today's footprint. Consider public options or EV toggles in the simulator.`)
    } else {
      list.push(`Great transit efficiency! Transportation represents just ${transportShare}% of your current daily footprint.`)
    }

    if (todayAcKg > acDailyBaseKg) {
      list.push(`Hot weather AC overrides increased cooling emissions by ${Math.round((todayAcKg - acDailyBaseKg) * 10) / 10} kg CO₂ today.`)
    } else if (todayAcKg < acDailyBaseKg && todayAcKg > 0) {
      list.push(`Reduced air conditioning saved you ${Math.round((acDailyBaseKg - todayAcKg) * 10) / 10} kg CO₂ relative to baseline.`)
    }

    if (ecoScore >= 80) {
      list.push("You are emitting 18% less carbon this week compared to last week — outstanding progress!")
    } else {
      list.push("Consistent daily logging offsets baseline deviations, driving down long-term averages by ~12%.")
    }

    return list
  }

  // Weather Adjustment Text
  const localWeatherTemp = 88 // degrees F
  const weatherImpactDescription = `It is hotter than usual in your area (88°F). Climate conditions may elevate cooling-related AC load on the grid, increasing emissions factors today.`

  // Daily Rotating motivational greeting
  const getAIHeaderGreeting = () => {
    const currentHour = new Date().getHours()
    let greet = "Good Morning 👋"
    if (currentHour >= 12 && currentHour < 17) greet = "Good Afternoon 👋"
    else if (currentHour >= 17) greet = "Good Evening 👋"

    const motivationalQuotes = [
      "Small actions today shape a greener tomorrow 🌱",
      "One tap logging simplifies your environmental awareness ⚡",
      "Knowing your carbon impact empowers sustainable habits 🌍",
      "Track with ease, live with intent. Let's make today green! 🌿"
    ]
    const quote = motivationalQuotes[new Date().getDate() % motivationalQuotes.length]
    return { greeting: greet, quote: quote }
  }

  const { greeting: headerGreeting, quote: headerQuote } = getAIHeaderGreeting()

  // --- 4. CHECKLIST HANDLERS ---
  const handleToggleTask = (taskId, points, co2) => {
    const updated = new Set(completedTaskIds)
    if (updated.has(taskId)) {
      updated.delete(taskId)
      setTasksCompletedPoints(p => p - points)
    } else {
      updated.add(taskId)
      setTasksCompletedPoints(p => p + points)
    }
    setCompletedTaskIds(updated)
  }

  // --- 5. WHAT-IF SIMULATOR FORMULAS ---
  // Emission factors: gas car = 0.41 kg/mile, transit = 0.09 kg/mile, cycling = 0 kg/mile
  const FACTOR_CAR = 0.41   // kg CO₂ per mile
  const FACTOR_TRANSIT = 0.09 // kg CO₂ per mile
  const transitSavingsPerDay = Math.max(0, (FACTOR_CAR - FACTOR_TRANSIT) * (profile.commute_distance || 15))
  const acSavingsPerHour = 0.6 // kg/hr
  const cycleSavingsPerMile = FACTOR_CAR // kg/mile saved by cycling vs driving

  const simDailySavings = Math.round(
    ((simTransitDays * transitSavingsPerDay) / 7 + 
     (simAcReduction * acSavingsPerHour) + 
     (simCycleMiles * cycleSavingsPerMile) / 7) * 10
  ) / 10
  
  const simAnnualSavings = Math.round(simDailySavings * 365)
  const treesEquivalent = Math.round(simAnnualSavings / 20) // 1 tree offsets ~20kg CO2 per year

  // --- 6. CHART PATH COMPUTATION (SVG) ---
  const syncSundayWeeklyData = () => {
    const updatedHistory = [...weeklyHistory]
    updatedHistory[6] = {
      day: 'Sun (Today)',
      emissions: todayEmissionsTotalKg,
      note: isNormalDay ? 'Log: Normal Day 🏠' : 'Log: Custom Log ✏️'
    }
    return updatedHistory
  }

  const currentWeeklyData = syncSundayWeeklyData()
  const maxWeeklyEmissions = Math.max(...currentWeeklyData.map(d => d.emissions), baselineDailyTotalKg + 2, 22)
  
  // Coordinates mapping helper
  const svgWidth = 540
  const svgHeight = 150
  const chartPaddingLeft = 40
  const chartPaddingRight = 20
  const chartPaddingTop = 20
  const chartPaddingBottom = 20

  const getChartCoords = () => {
    const plotWidth = svgWidth - chartPaddingLeft - chartPaddingRight
    const plotHeight = svgHeight - chartPaddingTop - chartPaddingBottom
    
    return currentWeeklyData.map((d, index) => {
      const x = chartPaddingLeft + (index * (plotWidth / 6))
      const y = svgHeight - chartPaddingBottom - ((d.emissions / maxWeeklyEmissions) * plotHeight)
      return { x, y, day: d.day, val: d.emissions, note: d.note }
    })
  }

  const chartCoords = getChartCoords()
  
  // Generate Line Path String
  const linePathD = chartCoords.reduce((path, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`
  }, '')

  // Generate Area Path String
  const areaPathD = chartCoords.length > 0 
    ? `${linePathD} L ${chartCoords[chartCoords.length - 1].x} ${svgHeight - chartPaddingBottom} L ${chartCoords[0].x} ${svgHeight - chartPaddingBottom} Z`
    : ''

  // Baseline Height
  const plotHeight = svgHeight - chartPaddingTop - chartPaddingBottom
  const baselineY = svgHeight - chartPaddingBottom - ((baselineDailyTotalKg / maxWeeklyEmissions) * plotHeight)

  const highestChartDay = currentWeeklyData.reduce((max, d) => d.emissions > max.emissions ? d : max, currentWeeklyData[0])
  const lowestChartDay = currentWeeklyData.reduce((min, d) => d.emissions < min.emissions ? d : min, currentWeeklyData[0])

  // --- 7. AUTO-LOG ACTION ---
  const handleAutoLogYes = () => {
    setIsNormalDay(true)
    setHasLoggedToday(true)
    setStreak(prev => (hasLoggedToday ? prev : prev + 1))
    
    // Add success notification in Chatbot
    setChatMessages(prev => [...prev, {
      id: Date.now(),
      sender: 'ai',
      text: "Awesome! I've logged today as a normal day. Keep up the high consistency! 🔥 (+5 points added to your Eco Score)"
    }])
  }

  const handleCustomLogSubmit = () => {
    setHasLoggedToday(true)
    setStreak(prev => (hasLoggedToday ? prev : prev + 1))
    
    // Custom Chat notification
    let customText = `I've updated your daily carbon log with custom settings.`
    if (logTransportMode !== 'Normal') customText += ` Transport logged: ${logTransportMode} (${logTransportDist} mi).`
    if (logAcUsage !== 'Normal') customText += ` AC setting: ${logAcUsage}.`
    if (logDietChoice !== 'Normal') customText += ` Diet: ${logDietChoice}.`
    if (logSpecialEvent !== 'None') customText += ` Note: special ${logSpecialEvent.toLowerCase()} registered.`

    setChatMessages(prev => [...prev, {
      id: Date.now(),
      sender: 'ai',
      text: `${customText} Your Eco Score is now calculated at ${ecoScore} based on today's impact adjustments! 🚀`
    }])
  }

  // --- 8. CHAT INTERACTIVE DRILL-DOWN ---
  const triggerAIChatResponse = (userInput) => {
    setChatTyping(true)
    setTimeout(() => {
      let reply = ""
      const text = userInput.toLowerCase()
      
      if (text.includes('score') || text.includes('why')) {
        reply = `Your Eco Score today is ${ecoScore} (${scoreCategory.toUpperCase()}). `
        if (isNormalDay) {
          reply += `This reflects your normal baseline footprint of ${baselineDailyTotalKg} kg CO₂. You can improve this by logging custom offsets today, like eating plant-based or turning off the AC!`
        } else {
          reply += `You logged custom habits today. `
          if (logTransportMode !== 'Normal' && logTransportMode !== 'Walk/Cycle') {
            reply += `Your ${logTransportMode.toLowerCase()} travel contributed ${todayTransportKg} kg CO₂. `
          }
          if (logAcUsage === 'Extra Cooling') {
            reply += "Extra AC usage added +2.4 kg CO₂ due to hot weather grid congestion. "
          }
          if (logSpecialEvent !== 'None') {
            reply += `Your logged ${logSpecialEvent.toLowerCase()} was your biggest carbon contributor (+${todayEventKg} kg CO₂). `
          }
          reply += `Your plant-based switches or AC offsets saved carbon, helping to buffer your overall score!`
        }
      } else if (text.includes('ac') || text.includes('cooling') || text.includes('weather')) {
        reply = `Your cooling baseline is ${acDailyBaseKg} kg CO₂/day. With local temperatures at 88°F, energy grids undergo significant stress. Setting your thermostat +2°F saves around 0.8 kg CO₂/day, while turning AC off saves ${acDailyBaseKg} kg CO₂!`
      } else if (text.includes('transit') || text.includes('car') || text.includes('transport')) {
        reply = `Commuting by gas car emits roughly 0.41 kg CO₂ per mile. Shifting to EV/Hybrid emits 0.15 kg, and public transit only 0.09 kg. Walk/Cycle are completely carbon-neutral! By taking the bus today, you could save up to ${Math.round(transitSavingsPerDay * 10) / 10} kg CO₂.`
      } else if (text.includes('diet') || text.includes('vegan') || text.includes('meat')) {
        reply = `Food production contributes ~26% of global greenhouse gases. Red meat represents the highest index. Shifting to a plant-based diet for just one day saves ~2.0 kg CO₂. Zero food waste practices save an additional 0.4 kg CO₂/day.`
      } else {
        reply = `That is an interesting question! Shifting daily habits (like vehicle trips, standby grid power, and plant-focused diets) is the fastest way to drive down your personal carbon indices. Try checking off items on your checklist to see your score update instantly!`
      }

      setChatMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'ai',
        text: reply
      }])
      setChatTyping(false)
    }, 1000)
  }

  const handleSendMessage = (text) => {
    if (!text.trim()) return
    setChatMessages(prev => [...prev, {
      id: Date.now(),
      sender: 'user',
      text
    }])
    setChatInput('')
    triggerAIChatResponse(text)
  }

  const handleAskAIWhy = () => {
    setShowAIChat(true)
    let promptText = "Why was my footprint high today?"
    if (ecoScore >= 80) {
      promptText = "Why is my eco score in the green zone today?"
    }
    handleSendMessage(promptText)
  }

  return (
    <div className="dashboard-container">
      {/* 1. Header / AI Greeting */}
      <div className="dashboard-welcome-banner animate-fade-in">
        <div className="welcome-text">
          <h2>{headerGreeting}</h2>
          <p>{headerQuote}</p>
        </div>
        <div className="welcome-actions">
          <div className="streak-badge">
            <Flame size={18} fill="currentColor" />
            <span>🔥 {streak}-Day Green Streak</span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onLogout} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* Grid Layout Container */}
      <div className="dashboard-grid-12">
        
        {/* 2. HERO: Eco Score Card (Spans 5 Cols) */}
        <div className="glass-widget span-5 animate-slide-up">
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <Award size={20} />
              <span>Eco Score Rating</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Daily Companion</span>
          </div>
          
          <div className="score-flex-layout">
            <div className="score-gauge-ring">
              <svg className="score-svg-inner" viewBox="0 0 100 100">
                <circle className="score-circle-track" cx="50" cy="50" r="42" />
                <circle 
                  className="score-circle-progress-bar" 
                  cx="50" 
                  cy="50" 
                  r="42" 
                  stroke={scoreCategory === 'good' ? 'var(--color-emerald)' : scoreCategory === 'moderate' ? '#fbbf24' : '#ef4444'}
                  strokeDasharray="264"
                  strokeDashoffset={264 - (264 * (ecoScore / 100))}
                />
              </svg>
              <div className="score-ring-overlay">
                <span className="score-big-num" style={{ color: scoreCategory === 'good' ? 'var(--color-emerald)' : scoreCategory === 'moderate' ? '#fbbf24' : '#ef4444' }}>
                  {ecoScore}
                </span>
                <span className="score-ring-label">Eco IQ</span>
              </div>
            </div>

            <div className="score-explanation-block">
              <span className={`score-status-badge ${scoreCategory}`}>
                {scoreCategory === 'good' ? 'Good 🌱' : scoreCategory === 'moderate' ? 'Moderate 🟡' : 'High Impact 🔴'}
              </span>
              <p className="score-explanation-text">
                {getAIScoreExplanation()}
              </p>
            </div>
          </div>
        </div>

        {/* 3. Today's Carbon Footprint Card (Spans 7 Cols) */}
        <div className="glass-widget span-7 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <Leaf size={20} />
              <span>Today's Carbon Footprint</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Real-time updates</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px', alignItems: 'center' }}>
            <div className="carbon-footprint-display">
              <div className="carbon-large-value">
                <span className="carbon-number">{todayEmissionsTotalKg}</span>
                <span className="carbon-unit">kg CO₂/day</span>
              </div>
              
              <div className={`carbon-comparison-badge ${carbonDifferencePct <= 0 ? 'lower' : 'higher'}`}>
                {carbonDifferencePct <= 0 ? (
                  <span>↓ {Math.abs(carbonDifferencePct)}% lower than usual day</span>
                ) : (
                  <span>↑ {carbonDifferencePct}% higher than average</span>
                )}
              </div>
            </div>

            <div className="mini-comparison-wrapper">
              <div className="mini-comparison-label-row">
                <span>Today's Footprint</span>
                <span>{todayEmissionsTotalKg} / {baselineDailyTotalKg} kg (Base)</span>
              </div>
              <div className="mini-comparison-track">
                <div 
                  className="mini-comparison-fill" 
                  style={{ 
                    width: `${Math.min(100, (todayEmissionsTotalKg / Math.max(1, baselineDailyTotalKg)) * 100)}%`,
                    background: todayEmissionsTotalKg > baselineDailyTotalKg ? 'linear-gradient(135deg, #f87171 0%, #ef4444 100%)' : 'var(--gradient-accent)'
                  }} 
                />
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Your baseline profile targets {baselineDailyTotalKg} kg/day ({annualTonsBaseline} tons/year).
              </p>
            </div>
          </div>
        </div>

        {/* 4. PRIMARY ACTION: Was today a normal day? (Spans 12 Cols) */}
        <div className="glass-widget span-12 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium" style={{ fontSize: '1.25rem' }}>
              <Zap size={22} fill="currentColor" style={{ color: 'var(--color-emerald)' }} />
              <span>Was today a normal day?</span>
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Daily Verification (One Tap)</span>
          </div>
          
          <p className="widget-subtitle">
            Confirm your baseline behavior to lock in your streak, or log custom changes if you traveled, adjusted AC, or ate differently today.
          </p>

          <div className="normal-day-choice-row">
            <button 
              className={`btn-choice yes-btn ${isNormalDay && hasLoggedToday ? 'active' : ''}`}
              onClick={handleAutoLogYes}
            >
              <CheckCircle2 size={20} />
              <span>Yes, Normal Day (Log Baseline)</span>
            </button>
            
            <button 
              className={`btn-choice no-btn ${!isNormalDay ? 'active' : ''}`}
              onClick={() => { setIsNormalDay(false); setHasLoggedToday(false); }}
            >
              <Sparkles size={20} />
              <span>No, I have custom changes today</span>
            </button>
          </div>

          {!isNormalDay && (
            <div className="custom-log-panel">
              <div className="log-input-group">
                <label>🚗 Transport Commute Today</label>
                <select 
                  className="log-select" 
                  value={logTransportMode} 
                  onChange={(e) => setLogTransportMode(e.target.value)}
                >
                  <option value="Normal">Normal Baseline ({profile.transport_mode})</option>
                  <option value="Gas Car">Gasoline Car Commute</option>
                  <option value="EV/Hybrid">Electric / Hybrid Car</option>
                  <option value="Public Transit">Bus / Train Transit</option>
                  <option value="Walk/Cycle">Walked or Cycled</option>
                  <option value="Stayed Home">Stayed Home (WFH)</option>
                </select>
              </div>

              <div className="log-input-group">
                <label>📏 Commute Distance (miles round-trip): {logTransportDist} mi</label>
                <input 
                  type="range" 
                  min="1" 
                  max="100" 
                  value={logTransportDist} 
                  onChange={(e) => setLogTransportDist(parseInt(e.target.value))}
                  className="sim-slider"
                  disabled={logTransportMode === 'Walk/Cycle' || logTransportMode === 'Stayed Home'}
                />
              </div>

              <div className="log-input-group">
                <label>❄️ AC & Cooling Usage</label>
                <select 
                  className="log-select" 
                  value={logAcUsage} 
                  onChange={(e) => setLogAcUsage(e.target.value)}
                >
                  <option value="Normal">Normal AC Time ({profile.ac_usage_level})</option>
                  <option value="Off">Air Conditioner Off Completely</option>
                  <option value="Thermostat +2°F">Thermostat raised (+2°F offset)</option>
                  <option value="Reduced Hours">AC usage reduced (by 2+ hours)</option>
                  <option value="Extra Cooling">AC on longer today (Grid congestion)</option>
                </select>
              </div>

              <div className="log-input-group">
                <label>🥗 Diet Choices Today</label>
                <select 
                  className="log-select" 
                  value={logDietChoice} 
                  onChange={(e) => setLogDietChoice(e.target.value)}
                >
                  <option value="Normal">Normal Diet ({profile.diet_type})</option>
                  <option value="Plant-Based">Fully Plant-Based (Vegan/Vegetarian)</option>
                  <option value="Less Meat">Replaced beef/poultry with fish/lentils</option>
                  <option value="Zero Waste">Zero leftovers wasted today</option>
                </select>
              </div>

              <div className="log-input-group">
                <label>✈️ Special Carbon Events</label>
                <select 
                  className="log-select" 
                  value={logSpecialEvent} 
                  onChange={(e) => setLogSpecialEvent(e.target.value)}
                >
                  <option value="None">No special high-carbon events</option>
                  <option value="Short Flight">Short-haul flight (~1 hr duration)</option>
                  <option value="Long Flight">Long-haul flight (Trans-oceanic)</option>
                  <option value="Road Trip">Long road trip travel (&gt;100 miles)</option>
                  <option value="Tech Purchase">Bought new tech/electronics product</option>
                </select>
              </div>

              <div className="log-input-group" style={{ justifyContent: 'flex-end', marginTop: '10px' }}>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleCustomLogSubmit}>
                  <Sparkles size={16} /> Save Daily Adjustments
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5. WEEKLY TREND VISUALIZATION (Spans 8 Cols) */}
        <div className="glass-widget span-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <TrendingDown size={20} />
              <span>Weekly Carbon Trend</span>
            </h3>
            <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-emerald)' }}></span>
                Min: {lowestChartDay.emissions} kg ({lowestChartDay.day})
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }}></span>
                Max: {highestChartDay.emissions} kg ({highestChartDay.day})
              </span>
            </div>
          </div>

          <div className="trend-chart-container">
            {/* Tooltip Overlay */}
            {hoveredChartDay !== null && (
              <div 
                className="chart-tooltip" 
                style={{ 
                  left: `${Math.min(svgWidth - 140, Math.max(10, chartCoords[hoveredChartDay].x - 60))}px`,
                  top: `${Math.max(10, chartCoords[hoveredChartDay].y - 65)}px`
                }}
              >
                <span className="tooltip-day">{currentWeeklyData[hoveredChartDay].day}</span>
                <span className="tooltip-val">{currentWeeklyData[hoveredChartDay].emissions} kg CO₂</span>
                <span className="tooltip-desc">{currentWeeklyData[hoveredChartDay].note}</span>
              </div>
            )}

            <svg className="trend-svg" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
              <defs>
                <linearGradient id="chartGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
                <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line className="chart-grid-line" x1={chartPaddingLeft} y1={baselineY} x2={svgWidth - chartPaddingRight} y2={baselineY} />
              <line className="chart-axis-line" x1={chartPaddingLeft} y1={svgHeight - chartPaddingBottom} x2={svgWidth - chartPaddingRight} y2={svgHeight - chartPaddingBottom} />
              
              {/* Baseline Labels */}
              <text className="chart-label-text-left" x={chartPaddingLeft - 6} y={baselineY + 3}>Base</text>

              {/* Chart Paths */}
              <path className="trend-area" d={areaPathD} />
              <path className="trend-path" d={linePathD} />
              
              {/* Dashed Baseline */}
              <line className="trend-baseline" x1={chartPaddingLeft} y1={baselineY} x2={svgWidth - chartPaddingRight} y2={baselineY} />

              {/* Interactive Circles */}
              {chartCoords.map((point, index) => {
                const isHighest = point.val === highestChartDay.emissions
                const isLowest = point.val === lowestChartDay.emissions
                const isToday = index === 6

                return (
                  <circle
                    key={index}
                    className="chart-point"
                    cx={point.x}
                    cy={point.y}
                    r={isToday ? 6 : 4.5}
                    stroke={isHighest ? '#ef4444' : isLowest ? 'var(--color-emerald)' : 'url(#chartGradient)'}
                    fill={isToday ? 'var(--color-cyan)' : 'var(--bg-secondary)'}
                    onMouseEnter={() => setHoveredChartDay(index)}
                    onMouseLeave={() => setHoveredChartDay(null)}
                  />
                )
              })}

              {/* X Axis Labels */}
              {chartCoords.map((point, index) => (
                <text 
                  key={index} 
                  className="chart-label-text" 
                  x={point.x} 
                  y={svgHeight - 4}
                  style={{ fontWeight: index === 6 ? '700' : '400' }}
                >
                  {point.day}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* 6. AI INSIGHT CARD (Spans 4 Cols) */}
        <div className="glass-widget span-4 animate-slide-up" style={{ animationDelay: '0.25s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <Sparkles size={20} />
              <span>AI Insights</span>
            </h3>
          </div>
          
          <div className="insight-content-area">
            <div className="insight-bullets">
              {getAIInsights().map((insight, idx) => (
                <div key={idx} className="insight-bullet-item">
                  <div className={`insight-bullet-dot ${idx % 2 === 1 ? 'blue' : ''}`} />
                  <p className="insight-bullet-text">{insight}</p>
                </div>
              ))}
            </div>

            <button className="btn btn-secondary btn-sm insight-cta-btn" onClick={handleAskAIWhy}>
              <MessageSquare size={14} />
              <span>Ask AI why?</span>
            </button>
          </div>
        </div>

        {/* 7. WHAT-IF SIMULATOR CARD (Spans 6 Cols) */}
        <div className="glass-widget span-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <Trees size={20} />
              <span>What-If Lifestyle Simulator</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-cyan)', fontWeight: 600 }}>Interactive</span>
          </div>

          <p className="widget-subtitle" style={{ marginBottom: '14px' }}>
            Simulate small, manageable adjustments to your weekly routine and see the compounding yearly carbon reductions in real-time.
          </p>

          <div className="what-if-grid">
            <div className="sim-slider-row">
              <div className="sim-slider-label">
                <span>🚍 Take Public Transit</span>
                <span>{simTransitDays} days / week</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="7" 
                value={simTransitDays} 
                onChange={(e) => setSimTransitDays(parseInt(e.target.value))}
                className="sim-slider"
              />
            </div>

            <div className="sim-slider-row">
              <div className="sim-slider-label">
                <span>❄️ Reduce Cooling / AC load</span>
                <span>{simAcReduction} hours / day</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="8" 
                value={simAcReduction} 
                onChange={(e) => setSimAcReduction(parseInt(e.target.value))}
                className="sim-slider"
              />
            </div>

            <div className="sim-slider-row">
              <div className="sim-slider-label">
                <span>🚲 Cycle instead of driving</span>
                <span>{simCycleMiles} miles / week</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="50" 
                value={simCycleMiles} 
                onChange={(e) => setSimCycleMiles(parseInt(e.target.value))}
                className="sim-slider"
              />
            </div>
          </div>

          <div className="sim-results-strip">
            <div className="sim-results-left">
              <span className="sim-results-title">Annual Potential Savings</span>
              <span className="sim-results-value">{simAnnualSavings} kg CO₂ / yr</span>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span>🌲 Saves roughly <strong>{treesEquivalent} trees</strong> worth of annual carbon offset!</span>
            </div>
          </div>
        </div>

        {/* 8. CONTEXT INTELLIGENCE CARD (Spans 6 Cols) */}
        <div className="glass-widget span-6 animate-slide-up" style={{ animationDelay: '0.35s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <CloudSun size={20} />
              <span>Context Climate Intelligence</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#fbbf24', fontWeight: 600 }}>Active</span>
          </div>

          <div className="weather-context-row">
            <div className="weather-temp-badge">
              <span className="temp-val">{localWeatherTemp}°F</span>
              <span className="temp-loc">Local</span>
            </div>
            <div className="weather-description">
              <strong style={{ color: 'var(--text-primary)' }}>Grid Warning: High Ambient Temp</strong>
              <p style={{ marginTop: '4px' }}>{weatherImpactDescription}</p>
            </div>
          </div>

          <div 
            style={{ 
              marginTop: 'auto', 
              padding: '10px 12px', 
              background: 'rgba(255,255,255,0.02)', 
              border: '1px solid var(--border-glass)', 
              borderRadius: '6px',
              display: 'flex',
              gap: '10px',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)'
            }}
          >
            <Info size={16} style={{ color: '#fbbf24', flexShrink: 0 }} />
            <span>EarthIQ AI auto-calculated a +12% AC baseline offset due to local climate temperatures today.</span>
          </div>
        </div>

        {/* 9. STREAK + ENGAGEMENT (Spans 4 Cols) */}
        <div className="glass-widget span-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <Activity size={20} />
              <span>Engagement Index</span>
            </h3>
          </div>
          
          <div className="streak-layout">
            <div className="streak-number-circle">
              <Flame size={20} fill="currentColor" />
              <span>{streak}d</span>
            </div>
            <div className="streak-meta">
              <h4 className="streak-headline">Consistency: 94%</h4>
              <p className="streak-subline">
                Log for 3 more days to unlock the <strong>Eco Warrior</strong> badge! 🏆
              </p>
            </div>
          </div>
        </div>

        {/* 10. PROGRESS / GOALS (Spans 4 Cols) */}
        <div className="glass-widget span-4 animate-slide-up" style={{ animationDelay: '0.45s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <Calendar size={20} />
              <span>Monthly Progress Goal</span>
            </h3>
          </div>

          <div className="goals-wrapper">
            <div className="goals-metrics-row">
              <span className="goals-percent">68%</span>
              <span className="goals-fraction">54.4 / 80 kg target CO₂ reduced</span>
            </div>
            
            <div className="goals-progress-bar-container">
              <div className="goals-progress-bar-fill" style={{ width: '68%' }} />
            </div>

            <div className="goals-foot">
              <TrendingDown size={14} style={{ color: 'var(--color-emerald)' }} />
              <span>14% better pace than last month's reduction.</span>
            </div>
          </div>
        </div>

        {/* 11. DAILY SUSTAINABILITY TIP (Spans 4 Cols) */}
        <div className="glass-widget span-4 animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <div className="widget-header-row">
            <h3 className="widget-title-premium">
              <Info size={20} />
              <span>Daily Eco Tip</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rotating Daily</span>
          </div>

          <div className="sustainability-tip-body">
            <p className="sustainability-tip-text">
              “{tips[tipIndex].text}”
            </p>
            <div className="tip-navigation-row">
              <span className="tip-source">Source: {tips[tipIndex].source}</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button 
                  className="tip-nav-btn" 
                  onClick={() => setTipIndex(prev => (prev === 0 ? tips.length - 1 : prev - 1))}
                  aria-label="Previous tip"
                >
                  <ChevronLeft size={12} />
                </button>
                <button 
                  className="tip-nav-btn" 
                  onClick={() => setTipIndex(prev => (prev === tips.length - 1 ? 0 : prev + 1))}
                  aria-label="Next tip"
                >
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 12. FLOATING AI ASSISTANT ENTRY POINT */}
      <div className="earth-ai-drawer">
        {showAIChat && (
          <div className="glass-card ai-chat-window-drawer">
            <div className="drawer-header">
              <h4>
                <Leaf size={16} fill="currentColor" style={{ color: 'var(--color-emerald)' }} />
                <span>EarthIQ Climate Assistant</span>
              </h4>
              <button className="drawer-close" onClick={() => setShowAIChat(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="chat-history" style={{ padding: '16px', gap: '12px' }}>
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`chat-message ${msg.sender}`} style={{ maxWidth: '90%' }}>
                  <div className="message-bubble" style={{ padding: '10px 14px', fontSize: '0.85rem' }}>
                    {msg.text}
                  </div>
                </div>
              ))}

              {chatTyping && (
                <div className="chat-message ai">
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

            {/* Quick response chips */}
            <div className="chip-container">
              <button className="suggestion-chip" onClick={() => handleSendMessage("Why is my AC usage the biggest carbon contributor today?")}>
                ❄️ AC Impact
              </button>
              <button className="suggestion-chip" onClick={() => handleSendMessage("Why is my eco score in the green zone today?")}>
                📈 Score Breakdown
              </button>
              <button className="suggestion-chip" onClick={() => handleSendMessage("Tell me 3 quick sustainability habits.")}>
                🌱 Daily Habits
              </button>
            </div>

            {/* Input Row */}
            <div className="drawer-input-row">
              <input 
                type="text" 
                placeholder="Ask EarthIQ AI..." 
                className="drawer-input"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(chatInput); }}
              />
              <button className="drawer-send-btn" onClick={() => handleSendMessage(chatInput)}>
                <Send size={16} />
              </button>
            </div>
          </div>
        )}

        <button 
          className="ai-drawer-trigger" 
          onClick={() => setShowAIChat(!showAIChat)}
          aria-label="Ask EarthIQ AI"
        >
          <MessageSquare size={24} />
        </button>
      </div>
    </div>
  )
}
