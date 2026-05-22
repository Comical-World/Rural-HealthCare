import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import { authService } from '../services/api'
import toast from 'react-hot-toast'
import { Leaf, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]  = useState(false)
  const [error, setError]      = useState('')

  const { login } = useAuth()
  const { t }     = useLang()
  const navigate  = useNavigate()

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) {
      setError(t('auth.bothRequired'))
      return
    }
    setLoading(true)
    try {
      const { data } = await authService.login(form)
      login(data)
      toast.success(`${t('auth.welcomeBack')}, ${data.fullName}!`)
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || t('auth.invalidCredentials')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (role) => {
    if (role === 'admin') {
      setForm({ email: 'admin@healthcare.com', password: 'Admin@123' })
    } else {
      setForm({ email: 'patient@healthcare.com', password: 'Patient@123' })
    }
    setError('')
  }

  return (
    <div className="min-h-screen flex bg-cream">
      {/* ── Left panel ────────────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-[46%] bg-forest-950 p-12 relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, #3d8540 0%, transparent 50%),
                               radial-gradient(circle at 75% 75%, #255528 0%, transparent 50%)`
          }}
        />
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-forest-800 opacity-30" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full bg-forest-700 opacity-20" />

        {/* Logo area */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-forest-500 rounded-xl flex items-center justify-center">
            <Leaf size={20} className="text-white" />
          </div>
          <div>
            <p className="font-display text-white text-lg font-semibold">{t('app.name')}</p>
            <p className="text-forest-400 text-xs tracking-wider uppercase">{t('app.tagline')}</p>
          </div>
        </div>

        {/* Main copy */}
        <div className="relative">
          <h1 className="font-display text-white text-4xl leading-tight mb-6">
            {t('auth.leftPanel.heading1')}
            <em className="text-forest-300 not-italic block">{t('auth.leftPanel.heading2')}</em>
          </h1>
          <p className="text-forest-400 text-base leading-relaxed max-w-xs">
            {t('auth.leftPanel.subtext')}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-10">
            {[
              { n: '4+',   label: t('auth.leftPanel.stat1Label') },
              { n: '24/7', label: t('auth.leftPanel.stat2Label') },
              { n: '100%', label: t('auth.leftPanel.stat3Label') },
            ].map(({ n, label }) => (
              <div key={label} className="bg-forest-900 rounded-xl p-4 border border-forest-800">
                <p className="font-display text-white text-2xl font-semibold">{n}</p>
                <p className="text-forest-500 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-forest-600 text-xs">{t('app.copyright')}</p>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile logo + language switcher */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="w-8 h-8 bg-forest-600 rounded-lg flex items-center justify-center">
                <Leaf size={16} className="text-white" />
              </div>
              <span className="font-display text-forest-900 font-semibold">{t('app.name')}</span>
            </div>
            <div className="ml-auto">
              <LanguageSwitcher />
            </div>
          </div>

          <h2 className="font-display text-3xl text-gray-900 mb-1">{t('auth.signIn')}</h2>
          <p className="text-stone-500 text-sm mb-8">{t('auth.signInDesc')}</p>

          {/* Demo shortcuts */}
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="flex-1 py-2 text-xs rounded-lg border border-forest-200 text-forest-700
                         hover:bg-forest-50 transition-colors font-medium"
            >
              {t('auth.demoAdmin')}
            </button>
            <button
              type="button"
              onClick={() => fillDemo('patient')}
              className="flex-1 py-2 text-xs rounded-lg border border-clay-200 text-clay-700
                         hover:bg-clay-50 transition-colors font-medium"
            >
              {t('auth.demoPatient')}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-lg px-4 py-3 mb-5 animate-fade-in">
              <AlertCircle size={15} className="text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label">{t('auth.email')}</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder={t('auth.emailPlaceholder')}
                className="input-field"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="input-label">{t('auth.password')}</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={t('auth.currentPasswordPlaceholder')}
                  className="input-field pr-10"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center mt-2 py-3 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {t('auth.signingIn')}
                </>
              ) : (
                <>
                  {t('auth.signIn')}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-500">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-forest-700 hover:text-forest-900 font-medium">
              {t('auth.createOne')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
