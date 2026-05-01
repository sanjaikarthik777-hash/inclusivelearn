import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'

const QUICK_REPLIES = [
  { label: '📐 Algebra basics', msg: 'Explain algebra basics in simple terms' },
  { label: '🌱 Photosynthesis', msg: 'What is photosynthesis?' },
  { label: '✍️ Improve writing', msg: 'How do I improve my writing skills?' },
  { label: "⚡ Newton's Laws", msg: "Explain Newton's three laws of motion" },
  { label: '💻 Algorithms', msg: 'What is an algorithm? Explain with an example' },
]

const SUBJECTS = [
  { icon: '📐', label: 'Mathematics' }, { icon: '🔬', label: 'Science' },
  { icon: '📖', label: 'English' },     { icon: '💻', label: 'Computer Science' },
  { icon: '🏛', label: 'History' },
]

/* ── LOCAL STYLES ── */
const PAGE_STYLE = `
  .tutor-page * { box-sizing: border-box; }
  .tutor-page { font-family: 'DM Sans', sans-serif; background: transparent; min-height: 100vh; color: white; display:flex; flex-direction:column; }
  .display-font { font-family: 'Space Grotesk', sans-serif; }
  
  /* Scrollbar */
  .tutor-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
  .tutor-scroll::-webkit-scrollbar-track { background: transparent; }
  .tutor-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
  .tutor-scroll::-webkit-scrollbar-thumb:hover { background: rgba(124,110,242,0.5); }
  
  /* Bubbles */
  .bubble-ai { 
    background: rgba(20,20,40,0.6); border: 1px solid rgba(255,255,255,0.05); color: rgba(255,255,255,0.9); 
    border-radius: 4px 20px 20px 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05); 
  }
  .bubble-user { 
    background: linear-gradient(135deg, rgba(124,110,242,0.9), rgba(0,226,222,0.8)); color: #FFF; 
    border-radius: 20px 4px 20px 20px; box-shadow: 0 10px 30px rgba(124,110,242,0.2); border: 1px solid rgba(255,255,255,0.1);
  }
  
  .typing-dot { width: 6px; height: 6px; background: #00E2DE; border-radius: 50%; max-height: 6px; animation: bounce 1.4s infinite ease-in-out both; }
  @keyframes bounce { 0%, 80%, 100% { transform: scale(0); opacity: 0.3; } 40% { transform: scale(1); opacity: 1; box-shadow: 0 0 10px #00E2DE; } }
  
  @keyframes pulseGlow { 0%, 100% { box-shadow: 0 0 30px rgba(124,110,242,0.4), inset 0 0 20px rgba(124,110,242,0.4); } 50% { box-shadow: 0 0 70px rgba(124,110,242,0.8), inset 0 0 40px rgba(0,226,222,0.4); } }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
`

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: '1rem', width: '100%', marginBottom: '1.5rem', animation: 'fadeIn .3s ease' }}>
      <div style={{ width: 40, height: 40, borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(124,110,242,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', boxShadow: '0 0 20px rgba(124,110,242,0.2)', flexShrink: 0 }}>🤖</div>
      <div className="bubble-ai" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 6, height: 'max-content' }}>
        {[0, 200, 400].map(d => <div key={d} className="typing-dot" style={{ animationDelay: `${d}ms` }} />)}
      </div>
    </div>
  )
}

function ChatMsg({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{ display: 'flex', gap: '1rem', width: '100%', marginBottom: '1.5rem', flexDirection: isUser ? 'row-reverse' : 'row', animation: 'fadeIn .4s ease' }}>
      <div style={{ 
        width: 40, height: 40, borderRadius: '14px', flexShrink: 0, 
        background: isUser ? 'linear-gradient(135deg,#7C6EF2,#00E2DE)' : 'rgba(255,255,255,0.03)', 
        border: isUser ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(124,110,242,0.3)', 
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', 
        boxShadow: isUser ? '0 5px 20px rgba(124,110,242,0.4)' : '0 0 20px rgba(124,110,242,0.2)' 
      }}>
        {isUser ? '👤' : '🤖'}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
        <div className={isUser ? 'bubble-user' : 'bubble-ai'} style={{ padding: '1.1rem 1.4rem', fontSize: '0.95rem', lineHeight: 1.6, letterSpacing: '0.2px' }} dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
        <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', marginTop: 8, fontWeight: 700, letterSpacing: 1, padding: '0 4px' }}>{msg.time}</div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   AI TUTOR MAIN
═══════════════════════════════════════════════ */
export default function AiTutor() {
  const [messages, setMessages] = useState([{
    id: 0, role: 'ai', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    content: "👋 **Welcome to your personalized AI Learning Hub!**\n\nI'm equipped with vast knowledge across **Mathematics, Sciences, Humanities, and Computer Science**. I can solve equations, design learning paths, or explain complex concepts.\n\nType your question below or use your microphone to get started."
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [ttsEnabled, setTtsEnabled] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const bottomRef = useRef(null)
  
  // Voice input logic
  const recognitionRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const sendMessage = async (text) => {
    const q = (text || input).trim()
    if (!q || loading) return
    setInput('')

    const userMsg = { id: Date.now(), role: 'user', content: q, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    setMessages(m => [...m, userMsg])
    setLoading(true)

    try {
      let data
      try {
        data = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, history: messages.slice(-6) }) }).then(r => r.json())
      } catch { 
        data = { response: `Analyzing the concept: **"${q}"**...\n\nYour neural tutor environment is operating without local inference APIs right now. In a full production setup with GPT-4 integrated, I will break down this topic using diagrams, historical context, and mathematically rigorous analogies.` } 
      }

      const aiMsg = { id: Date.now() + 1, role: 'ai', content: data.response || data.message || 'I encountered an anomaly in my neural link. Please try again.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      setMessages(m => [...m, aiMsg])

      if (ttsEnabled && window.speechSynthesis) {
        const utt = new SpeechSynthesisUtterance(aiMsg.content.replace(/<[^>]*>/g, '').replace(/\*\*/g, ''))
        utt.rate = 0.95
        window.speechSynthesis.speak(utt)
      }
    } catch { 
      setMessages(m => [...m, { id: Date.now() + 1, role: 'ai', content: 'Connection severed. Please attempt your query again.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
    } finally { setLoading(false) }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const toggleVoiceInput = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return alert("Speech Recognition not supported in this browser.")
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return }
    
    const rec = new SR()
    rec.lang = 'en-US'
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript
      setInput(text)
      setIsListening(false)
    }
    rec.onerror = () => setIsListening(false)
    rec.onend = () => setIsListening(false)
    rec.start(); 
    recognitionRef.current = rec; 
    setIsListening(true)
  }

  return (
    <div className="tutor-page">
      <style>{PAGE_STYLE}</style>
      <Navbar />



      {/* Main Architectural Container */}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1400, margin: '0 auto', padding: '2rem', height: 'calc(100vh - 75px)', width: '100%', display: 'flex', gap: '2rem' }}>
        
        {/* SIDEBAR */}
        <div style={{ width: 320, background: 'rgba(15, 12, 25, 0.65)', backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 28, padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '2rem', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)' }}>
          
          {/* Status Monitor / Avatar */}
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20, padding: '2rem 1rem', position: 'relative', overflow: 'hidden' }}>
             <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(124,110,242,0.1), transparent 70%)', pointerEvents: 'none' }} />
             
             {/* Glowing orb avatar */}
             <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'linear-gradient(135deg, #7C6EF2, #00E2DE)', margin: '0 auto 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.8rem', animation: loading ? 'pulseGlow 1.5s infinite' : 'pulseGlow 4s infinite' }}>🤖</div>
             
             <div className="display-font" style={{ fontWeight: 800, fontSize: '1.3rem', color: '#FFF', letterSpacing: '-0.02em', marginBottom: 6 }}>Nexus AI Tutor</div>
             <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontWeight: 700 }}>
               <span style={{ width: 8, height: 8, borderRadius: '50%', background: loading ? '#FE8BB3' : '#00E2DE', boxShadow: `0 0 10px ${loading ? '#FE8BB3' : '#00E2DE'}`, transition: 'all 0.4s' }}></span>
               {loading ? 'Processing Data...' : 'Systems Online'}
             </div>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: '1rem' }}>Knowledge Base Options</div>
            <div className="tutor-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '25vh', overflowY: 'auto', paddingRight: 4 }}>
              {SUBJECTS.map(s => (
                <button key={s.label} onClick={() => setInput(`Help me learn about ${s.label}. Give me a beginner-friendly overview.`)} 
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.85rem 1rem', borderRadius: 14, border: '1px solid rgba(255,255,255,0.03)', background: 'rgba(255,255,255,0.015)', color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)', textAlign: 'left', fontWeight: 600 }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,110,242,0.15)'; e.currentTarget.style.color = '#FFF'; e.currentTarget.style.borderColor = 'rgba(124,110,242,0.4)'; e.currentTarget.style.transform = 'translateX(6px)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.015)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.03)'; e.currentTarget.style.transform = 'translateX(0)' }}>
                  <span style={{ fontSize: '1.2rem' }}>{s.icon}</span> {s.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={() => { setTtsEnabled(t => !t); window.speechSynthesis?.cancel() }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, background: ttsEnabled ? 'rgba(0,226,222,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${ttsEnabled ? 'rgba(0,226,222,0.4)' : 'rgba(255,255,255,0.05)'}`, color: ttsEnabled ? '#00E2DE' : 'rgba(255,255,255,0.6)', padding: '0.85rem 1rem', borderRadius: 14, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, transition: 'all 0.3s ease' }}>
              <i className={`bi bi-${ttsEnabled ? 'volume-up-fill' : 'volume-mute-fill'}`} style={{ fontSize: '1.1rem' }}></i> Voice Output {ttsEnabled ? 'ON' : 'OFF'}
            </button>
            <button onClick={() => setMessages([messages[0]])} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)', padding: '0.85rem 1rem', borderRadius: 14, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, transition: 'all 0.3s ease' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(254,139,179,0.15)'; e.currentTarget.style.color = '#FE8BB3'; e.currentTarget.style.borderColor = 'rgba(254,139,179,0.4)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)' }}>
              <i className="bi bi-trash3" style={{ fontSize: '1rem' }}></i> Purge Memory
            </button>
          </div>
        </div>

        {/* MAIN CHAT INTERFACE */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'rgba(10, 8, 20, 0.65)', backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 28, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)' }}>
          
          {/* Header Bar */}
          <div style={{ padding: '1.25rem 2.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#00E2DE', boxShadow: '0 0 12px #00E2DE' }} />
              <span className="display-font" style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em' }}>Unified Learning Stream</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase' }}>
              <i className="bi bi-shield-check"></i> Encrypted Session
            </div>
          </div>

          {/* Messages Stream */}
          <div className="tutor-scroll" style={{ flex: 1, overflowY: 'auto', padding: '2.5rem', display: 'flex', flexDirection: 'column' }}>
            {messages.map(m => <ChatMsg key={m.id} msg={m} />)}
            {loading && <TypingIndicator />}
            <div ref={bottomRef}></div>
          </div>

          {/* Input & Output Area */}
          <div style={{ background: 'rgba(5, 3, 10, 0.5)', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            
            {/* Quick Prompts Carousel */}
            <div className="tutor-scroll" style={{ padding: '1.25rem 2.5rem 0', display: 'flex', gap: '0.75rem', overflowX: 'auto', whiteSpace: 'nowrap' }}>
              {QUICK_REPLIES.map(q => (
                <button key={q.label} onClick={() => sendMessage(q.msg)} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)', padding: '0.6rem 1.25rem', borderRadius: 100, fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)', display: 'inline-flex', alignItems: 'center' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,110,242,0.15)'; e.currentTarget.style.borderColor = 'rgba(124,110,242,0.5)'; e.currentTarget.style.color = '#FFF' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)' }}>
                  {q.label}
                </button>
              ))}
            </div>

            {/* Main Text / Voice Input */}
            <div style={{ padding: '1.25rem 2.5rem 2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', background: 'rgba(255,255,255,0.02)', padding: '0.6rem 0.6rem 0.6rem 1.5rem', borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', transition: 'border 0.3s ease, box-shadow 0.3s ease', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.2)' }} 
                onFocusCapture={e => { e.currentTarget.style.borderColor='rgba(124,110,242,0.6)'; e.currentTarget.style.boxShadow='0 0 20px rgba(124,110,242,0.1), inset 0 2px 10px rgba(0,0,0,0.2)'; }} 
                onBlurCapture={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.08)'; e.currentTarget.style.boxShadow='inset 0 2px 10px rgba(0,0,0,0.2)'; }}>
                
                <textarea
                  value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                  placeholder="Ask any complex question or outline a concept..."
                  rows={1} style={{ flex: 1, background: 'transparent', border: 'none', color: '#FFF', fontSize: '1.05rem', resize: 'none', outline: 'none', lineHeight: 1.6, minHeight: '30px', padding: '0.4rem 0', alignSelf: 'center', fontFamily: 'var(--font-primary)' }}
                />
                
                {/* Submit Actions */}
                <div style={{ display: 'flex', gap: 10, paddingBottom: 2, paddingRight: 2 }}>
                  <button onClick={toggleVoiceInput} style={{ width: 48, height: 48, borderRadius: '50%', border: `1px solid ${isListening ? 'rgba(0,226,222,0.5)' : 'transparent'}`, background: isListening ? 'rgba(0,226,222,0.1)' : 'transparent', color: isListening ? '#00E2DE' : 'rgba(255,255,255,0.4)', fontSize: '1.3rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#00E2DE'} onMouseLeave={e => e.currentTarget.style.color = isListening ? '#00E2DE' : 'rgba(255,255,255,0.4)'} title="Voice Input">
                    <i className={`bi bi-mic${isListening ? '-fill' : ''}`}></i>
                  </button>
                  <button onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{ width: 48, height: 48, borderRadius: 20, border: 'none', background: loading || !input.trim() ? 'rgba(255,255,255,0.08)' : 'linear-gradient(135deg,#7C6EF2,#00E2DE)', color: loading || !input.trim() ? 'rgba(255,255,255,0.3)' : 'white', fontSize: '1.3rem', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)', boxShadow: loading || !input.trim() ? 'none' : '0 10px 25px rgba(124,110,242,0.5)' }}>
                    <i className="bi bi-send-fill" style={{ marginLeft: loading || !input.trim() ? 0 : -2 }}></i>
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 1rem', marginTop: '0.85rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>Shift + Enter for new line</span>
                <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>Powered by Deep Learning API</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
