import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080e] px-4 pt-24 pb-20 text-center">
      <p className="font-display text-7xl font-bold text-[#c5f135]">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-white">Səhifə tapılmadı</h1>
      <p className="mt-2 mb-8 text-white/45">
        Axtardığınız səhifə mövcud deyil və ya ünvanı dəyişib.
      </p>
      <Button onClick={() => navigate('/')}>Ana səhifəyə qayıt</Button>
    </div>
  )
}
