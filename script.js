// Simple, accurate countdown using absolute end time
const el = id => document.getElementById(id)
const hoursIn = el('hours')
const minutesIn = el('minutes')
const secondsIn = el('seconds')
const startBtn = el('start')
const pauseBtn = el('pause')
const resetBtn = el('reset')
const display = el('display')
const progressBar = el('progressBar')
const presetButtons = Array.from(document.querySelectorAll('.presets button'))

let totalSeconds = 0
let remaining = 0
let endTime = null
let timerId = null
let running = false
let audioCtx = null

function formatTime(sec){
  sec = Math.max(0, Math.floor(sec))
  const h = Math.floor(sec/3600)
  const m = Math.floor((sec%3600)/60)
  const s = sec%60
  return [h,m,s].map(n => String(n).padStart(2,'0')).join(':')
}

function updateUI(){
  display.textContent = formatTime(remaining)
  const pct = totalSeconds ? ((totalSeconds - remaining) / totalSeconds) * 100 : 0
  progressBar.style.width = Math.min(100, Math.max(0, pct)) + '%'
}

function tick(){
  const now = Date.now()
  remaining = Math.round(Math.max(0,(endTime - now)/1000))
  updateUI()
  if(remaining <= 0){
    stopTimer(true)
  }
}

function startTimer(){
  if(running) return
  // Calculate total seconds from inputs if not already set
  if(!totalSeconds || remaining === 0){
    const h = parseInt(hoursIn.value || '0',10)
    const m = parseInt(minutesIn.value || '0',10)
    const s = parseInt(secondsIn.value || '0',10)
    totalSeconds = Math.max(0, (h||0)*3600 + (m||0)*60 + (s||0))
    remaining = totalSeconds
  }
  if(totalSeconds <= 0) return alert('Please set a time greater than 0')

  endTime = Date.now() + remaining*1000
  running = true
  startBtn.disabled = true
  pauseBtn.disabled = false
  resetBtn.disabled = false

  tick()
  timerId = setInterval(tick,250)
}

function pauseTimer(){
  if(!running) return
  running = false
  clearInterval(timerId)
  timerId = null
  // recompute remaining precisely
  remaining = Math.round(Math.max(0,(endTime - Date.now())/1000))
  startBtn.disabled = false
  pauseBtn.disabled = true
}

function stopTimer(completed=false){
  running = false
  clearInterval(timerId)
  timerId = null
  if(!completed){
    remaining = totalSeconds
  } else {
    remaining = 0
    playBeep()
    flashBackground()
  }
  startBtn.disabled = false
  pauseBtn.disabled = true
}

function resetTimer(){
  stopTimer(false)
  totalSeconds = 0
  remaining = 0
  endTime = null
  updateUI()
  resetBtn.disabled = true
}

function setPreset(sec){
  totalSeconds = sec
  remaining = sec
  hoursIn.value = Math.floor(sec/3600)
  minutesIn.value = Math.floor((sec%3600)/60)
  secondsIn.value = sec%60
  updateUI()
}

presetButtons.forEach(b => b.addEventListener('click',e => setPreset(parseInt(b.dataset.seconds,10))))
startBtn.addEventListener('click', startTimer)
pauseBtn.addEventListener('click', pauseTimer)
resetBtn.addEventListener('click', resetTimer)

// Allow Enter key to start
[hoursIn,minutesIn,secondsIn].forEach(i => i.addEventListener('keydown', e => {
  if(e.key === 'Enter') startTimer()
}))

// small feedback effects
function flashBackground(){
  document.body.style.transition = 'background-color 150ms ease'
  const orig = document.body.style.background
  document.body.style.background = 'linear-gradient(180deg,#08333a,#07202a)'
  setTimeout(()=> document.body.style.background = orig, 900)
}

function playBeep(){
  try{
    // create/resume a shared AudioContext on first user gesture if necessary
    if(!audioCtx){
      audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    } else if(audioCtx.state === 'suspended'){
      // some browsers suspend until user interaction
      audioCtx.resume().catch(()=>{})
    }

    const o = audioCtx.createOscillator()
    const g = audioCtx.createGain()
    o.type = 'sine'
    o.frequency.value = 880

    // start with very small gain to avoid clicks, then ramp up and down
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.6, audioCtx.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.0)

    o.connect(g)
    g.connect(audioCtx.destination)
    o.start(audioCtx.currentTime)
    o.stop(audioCtx.currentTime + 1.05)
  }catch(e){
    // fallback: silent (browsers may block audio if not created on user gesture)
  }
}

// init
resetTimer()
updateUI()
