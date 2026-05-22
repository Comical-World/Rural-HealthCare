import { Link } from 'react-router-dom'
import { Leaf, ArrowLeft } from 'lucide-react'
import { useLang } from '../context/LanguageContext'

export default function NotFoundPage() {
  const { t } = useLang()
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="text-center animate-slide-up">
        <div className="w-16 h-16 bg-forest-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Leaf size={28} className="text-forest-500" />
        </div>
        <h1 className="font-display text-7xl text-forest-900 font-bold mb-2">404</h1>
        <p className="font-display text-xl text-stone-600 mb-2">{t('common.pageNotFound')}</p>
        <p className="text-stone-400 text-sm mb-8 max-w-xs mx-auto">{t('common.pageNotFoundDesc')}</p>
        <Link to="/dashboard" className="btn-primary inline-flex">
          <ArrowLeft size={16} /> {t('common.backToDashboard')}
        </Link>
      </div>
    </div>
  )
}
