'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import { login } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { useLang } from '@/lib/langContext'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { lang, setLang, t, isRtl } = useLang()
  const { register, handleSubmit } = useForm<{email:string;password:string}>()

  const onSubmit = async (data: {email:string;password:string}) => {
    setLoading(true); setError('')
    try {
      const res = await login(data)
      const { token, name, email, role } = res.data
      setAuth(token, { id: '', name, email, role })
      router.push('/admin/applications')
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } }
      setError(err?.response?.data?.message || t.login_invalidCredentials)
    } finally { setLoading(false) }
  }

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-brand-blue bubble-bg flex items-center justify-center p-4 sm:p-6 relative">

      {/* Language switcher — top corner of the page, outside the card */}
      <div className="absolute top-4 ltr:right-5 rtl:left-5 flex gap-2 z-20">
        {(['en', 'ar'] as const).map(l => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`px-4 py-1.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
              lang === l
                ? 'bg-white text-brand-blue shadow-md'
                : 'text-white/80 border border-white/40 hover:border-white hover:text-white hover:bg-white/10'
            }`}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card-hover p-6 sm:p-10 w-full max-w-md relative z-10">

        {/* Logo & heading */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mx-auto mb-6">
            <Image src="/malahi-logo.svg" alt="Malahi" width={120} height={48} className="h-12 w-auto" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-800 tracking-tight">
            {t.login_title}
          </h1>
          <p className="text-gray-500 text-base mt-2">{t.login_subtitle}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-base px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-base font-semibold text-gray-700">
              {t.login_email}
            </Label>
            <Input
              id="email"
              {...register('email')}
              type="email"
              required
              autoFocus
              className="!text-base !h-12"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-base font-semibold text-gray-700">
              {t.login_password}
            </Label>
            <Input
              id="password"
              {...register('password')}
              type="password"
              required
              className="!text-base !h-12"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full !py-4 !text-base font-bold mt-1"
          >
            {loading ? t.login_submitting : t.login_submit}
          </button>
        </form>
      </div>
    </div>
  )
}
