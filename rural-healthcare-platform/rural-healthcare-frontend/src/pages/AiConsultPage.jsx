import { useState, useRef, useEffect, useCallback } from 'react'
import { aiService } from '../services/api'
import { useLang } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  Brain, Send, RotateCcw, Trash2, Sparkles,
  AlertTriangle, CheckCircle, Clock, ChevronDown,
  ChevronUp, User, Bot, Zap, Info
} from 'lucide-react'

// ── Urgency config ────────────────────────────────────────────────────────────
const URGENCY_CONFIG = {
  LOW:       { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-800',  icon: CheckCircle,    dot: 'bg-green-500'  },
  MEDIUM:    { bg: 'bg-amber-50',  border: 'border-amber-200',  text: 'text-amber-800',  icon: Clock,          dot: 'bg-amber-500'  },
  HIGH:      { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-800', icon: AlertTriangle,  dot: 'bg-orange-500' },
  EMERGENCY: { bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-800',    icon: AlertTriangle,  dot: 'bg-red-500'    },
  UNKNOWN:   { bg: 'bg-stone-50',  border: 'border-stone-200',  text: 'text-stone-700',  icon: Info,           dot: 'bg-stone-400'  },
}

// ── Section block ─────────────────────────────────────────────────────────────
function Section({ label, content, accent = false }) {
  if (!content) return null
  return (
    <div className={`rounded-lg p-3 ${accent ? 'bg-forest-50 border border-forest-100' : 'bg-stone-50'}`}>
      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">{label}</p>
      <p className="text-sm text-stone-800 leading-relaxed whitespace-pre-line">{content}</p>
    </div>
  )
}

// ── Urgency badge ─────────────────────────────────────────────────────────────
function UrgencyBadge({ level, t }) {
  const cfg = URGENCY_CONFIG[level] || URGENCY_CONFIG.UNKNOWN
  const Icon = cfg.icon
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium ${cfg.bg} ${cfg.border} ${cfg.text}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot} animate-pulse-soft`} />
      <Icon size={14} />
      {t(`aiConsult.urgency.${level}`) || level}
    </div>
  )
}

// ── AI Response card ──────────────────────────────────────────────────────────
function AiResponseCard({ response, t }) {
  const [expanded, setExpanded] = useState(true)

  if (!response.structuredParsed) {
    return (
      <div className="bg-white border border-stone-200 rounded-xl p-4 text-sm text-stone-700 leading-relaxed">
        <p>{response.rawResponse}</p>
        {response.disclaimer && (
          <p className="text-xs text-stone-400 mt-3 pt-3 border-t border-stone-100">{response.disclaimer}</p>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-card">
      {/* Urgency header */}
      <div className="px-4 py-3 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
        <UrgencyBadge level={response.urgencyLevel} t={t} />
        <div className="flex items-center gap-3">
          {response.processingTimeMs > 0 && (
            <span className="text-xs text-stone-400">
              {t('aiConsult.processingTime')}: {response.processingTimeMs}{t('aiConsult.ms')}
            </span>
          )}
          <button
            onClick={() => setExpanded(e => !e)}
            className="text-stone-400 hover:text-stone-600 transition-colors"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 space-y-3">
          <Section label={t('aiConsult.sections.summary')}            content={response.summary} accent />
          <Section label={t('aiConsult.sections.possibleConditions')} content={response.possibleConditions} />
          <Section label={t('aiConsult.sections.recommendedActions')} content={response.recommendedActions} accent />
          {response.homeRemedies && response.homeRemedies !== 'None recommended' && (
            <Section label={t('aiConsult.sections.homeRemedies')}     content={response.homeRemedies} />
          )}
          <Section label={t('aiConsult.sections.whenToSeeDoctor')}    content={response.whenToSeeDoctor} />
          {response.urgencyExplanation && (
            <Section label={t('aiConsult.sections.urgencyExplanation')} content={response.urgencyExplanation} />
          )}

          {/* Disclaimer */}
          <div className="flex items-start gap-2 pt-1 border-t border-stone-100">
            <AlertTriangle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-stone-400 leading-relaxed">
              {response.disclaimer || t('aiConsult.disclaimer')}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Chat bubble ───────────────────────────────────────────────────────────────
function ChatBubble({ message, t }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 animate-slide-up ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-semibold
        ${isUser ? 'bg-forest-600' : 'bg-violet-600'}`}>
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>

      {/* Content */}
      <div className={`flex-1 max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-400">
            {isUser ? t('aiConsult.you') : t('aiConsult.aiAssistant')}
          </span>
          <span className="text-xs text-stone-300">{message.timestamp}</span>
        </div>

        {isUser ? (
          <div className="bg-forest-700 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm leading-relaxed">
            {message.content}
          </div>
        ) : (
          <div className="w-full">
            {message.structuredData
              ? <AiResponseCard response={message.structuredData} t={t} />
              : (
                <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm text-stone-700 leading-relaxed">
                  {message.content}
                </div>
              )
            }
          </div>
        )}
      </div>
    </div>
  )
}

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator({ t }) {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-violet-600 flex-shrink-0 flex items-center justify-center">
        <Bot size={14} className="text-white" />
      </div>
      <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[0,1,2].map(i => (
              <span key={i} className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <span className="text-xs text-stone-400">{t('aiConsult.submitting')}</span>
        </div>
      </div>
    </div>
  )
}

// ── Context panel (collapsible) ───────────────────────────────────────────────
function ContextPanel({ context, onChange, t }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-stone-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-stone-50 hover:bg-stone-100 transition-colors text-sm text-stone-600"
      >
        <span className="flex items-center gap-2">
          <Info size={14} className="text-stone-400" />
          {t('aiConsult.optionalContext')}
        </span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div className="p-4 grid grid-cols-2 gap-3 border-t border-stone-100 animate-fade-in">
          <div>
            <label className="input-label">{t('aiConsult.ageLabel')}</label>
            <input
              value={context.patientAge}
              onChange={e => onChange('patientAge', e.target.value)}
              placeholder={t('aiConsult.agePlaceholder')}
              className="input-field py-2 text-sm"
            />
          </div>
          <div>
            <label className="input-label">{t('aiConsult.genderLabel')}</label>
            <select
              value={context.patientGender}
              onChange={e => onChange('patientGender', e.target.value)}
              className="input-field py-2 text-sm"
            >
              {Object.entries(t('aiConsult.genderOptions')).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="input-label">{t('aiConsult.conditionsLabel')}</label>
            <input
              value={context.knownConditions}
              onChange={e => onChange('knownConditions', e.target.value)}
              placeholder={t('aiConsult.conditionsPlaceholder')}
              className="input-field py-2 text-sm"
            />
          </div>
          <div>
            <label className="input-label">{t('aiConsult.medicationsLabel')}</label>
            <input
              value={context.currentMedications}
              onChange={e => onChange('currentMedications', e.target.value)}
              placeholder={t('aiConsult.medicationsPlaceholder')}
              className="input-field py-2 text-sm"
            />
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main AiConsultPage ────────────────────────────────────────────────────────
export default function AiConsultPage() {
  const { t, lang }  = useLang()
  const { user }     = useAuth()

  const [messages, setMessages] = useState([])
  const [symptoms, setSymptoms] = useState('')
  const [loading, setLoading]   = useState(false)
  const [context, setContext]   = useState({
    patientAge: '', patientGender: '', knownConditions: '', currentMedications: ''
  })

  const chatEndRef    = useRef(null)
  const textareaRef   = useRef(null)
  const MIN_CHARS = 3

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleContextChange = useCallback((field, value) => {
    setContext(c => ({ ...c, [field]: value }))
  }, [])

  const formatTime = () =>
    new Date().toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      hour: '2-digit', minute: '2-digit'
    })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = symptoms.trim()
    if (trimmed.length < MIN_CHARS) {
      toast.error(t('aiConsult.minChars'))
      return
    }

    // Add user message
    const userMsg = {
      role: 'user',
      content: trimmed,
      timestamp: formatTime(),
    }
    setMessages(m => [...m, userMsg])
    setSymptoms('')
    setLoading(true)

    try {
      const { data } = await aiService.consult({
        symptoms: trimmed,
        patientAge: context.patientAge,
        patientGender: context.patientGender || undefined,
        knownConditions: context.knownConditions,
        currentMedications: context.currentMedications,
        language: lang,
      })

      const aiMsg = {
        role: 'assistant',
        content: data.summary || data.rawResponse,
        timestamp: formatTime(),
        structuredData: data,
      }
      setMessages(m => [...m, aiMsg])
    } catch (err) {
      toast.error(t('aiConsult.errorFailed'))
      setMessages(m => [...m, {
        role: 'assistant',
        content: t('aiConsult.errorFailed'),
        timestamp: formatTime(),
        structuredData: null,
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleClear = () => {
    setMessages([])
    setSymptoms('')
    setContext({ patientAge: '', patientGender: '', knownConditions: '', currentMedications: '' })
  }

  const charCount = symptoms.length

  return (
    <div className="animate-fade-in flex flex-col h-[calc(100vh-4rem)]">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="page-header flex items-start justify-between flex-shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 bg-violet-100 rounded-lg flex items-center justify-center">
              <Brain size={15} className="text-violet-700" />
            </div>
            <h1 className="font-display text-3xl text-gray-900">{t('aiConsult.title')}</h1>
          </div>
          <p className="text-stone-500 text-sm">{t('aiConsult.subtitle')}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <Sparkles size={12} className="text-violet-500" />
            <span className="text-xs text-violet-600 font-medium">{t('aiConsult.badge')}</span>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={handleClear} className="btn-secondary text-xs py-2">
            <Trash2 size={13} /> {t('aiConsult.clearChat')}
          </button>
        )}
      </div>

      {/* ── Demo note ─────────────────────────────────────────────────────── */}
      <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-4 flex-shrink-0">
        <Zap size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700 leading-relaxed">{t('aiConsult.demoNote')}</p>
      </div>

      {/* ── Chat area ─────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto space-y-5 mb-4 pr-1 min-h-0">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mb-4">
              <Brain size={32} className="text-violet-300" />
            </div>
            <p className="font-display text-lg text-stone-600 mb-1">{t('aiConsult.historyTitle')}</p>
            <p className="text-stone-400 text-sm max-w-xs">{t('aiConsult.noHistory')}</p>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <ChatBubble key={idx} message={msg} t={t} />
            ))}
            {loading && <TypingIndicator t={t} />}
          </>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* ── Input area ────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 space-y-3 border-t border-stone-100 pt-4">
        {/* Context panel */}
        <ContextPanel context={context} onChange={handleContextChange} t={t} />

        {/* Textarea + submit */}
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={symptoms}
              onChange={e => setSymptoms(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('aiConsult.inputPlaceholder')}
              rows={3}
              disabled={loading}
              className="input-field resize-none pr-14 text-sm leading-relaxed disabled:opacity-60 disabled:cursor-not-allowed"
            />
            {/* Char count */}
            <div className="absolute bottom-2.5 left-3.5 text-xs text-stone-300">
              {charCount} {t('aiConsult.charCount')}
            </div>
            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || charCount < MIN_CHARS}
              className="absolute right-2.5 bottom-2.5 w-9 h-9 bg-forest-700 hover:bg-forest-800
                         disabled:opacity-40 disabled:cursor-not-allowed
                         rounded-lg flex items-center justify-center transition-all duration-150
                         active:scale-95"
            >
              {loading
                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <Send size={15} className="text-white" />
              }
            </button>
          </div>
          <p className="text-xs text-stone-400 text-right">
            ↵ Enter {t('aiConsult.submitBtn').toLowerCase()} · Shift+Enter for new line
          </p>
        </form>
      </div>
    </div>
  )
}
