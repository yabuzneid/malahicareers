'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast, { Toaster } from 'react-hot-toast'
import { getSettingsPublic, submitApplication, checkEmail, checkMobile } from '@/lib/api'
import type { LookupItem } from '@/types'
import { useLang } from '@/lib/langContext'
import { PhoneInput } from '@/components/ui/phone-input'

// Sentinel strings — mapped to translated messages at render time so zod never
// surfaces hardcoded English to Arabic users.
const schema = z.object({
  firstName:       z.string().min(1, 'ERR_REQUIRED').max(50),
  fatherName:      z.string().min(1, 'ERR_REQUIRED').max(50),
  grandfatherName: z.string().min(1, 'ERR_REQUIRED').max(50),
  familyName:      z.string().min(1, 'ERR_REQUIRED').max(50),
  mobile:          z.string().min(7, 'ERR_MOBILE'),
  email:           z.string().email('ERR_EMAIL'),
  nationalityId:   z.coerce.number().min(1, 'ERR_REQUIRED'),
  specialityId:    z.coerce.number().min(1, 'ERR_REQUIRED'),
  professionId:    z.coerce.number().min(1, 'ERR_REQUIRED'),
  branchId:        z.coerce.number().min(1, 'ERR_REQUIRED'),
  bio:             z.string().max(500).optional(),
})
type FormData = z.infer<typeof schema>

export default function CareersPage() {
  const { lang, setLang, t, isRtl } = useLang()
  const [branches, setBranches]           = useState<LookupItem[]>([])
  const [specialities, setSpecialities]   = useState<LookupItem[]>([])
  const [professions, setProfessions]     = useState<LookupItem[]>([])
  const [nationalities, setNationalities] = useState<LookupItem[]>([])
  const [submitted, setSubmitted]     = useState(false)
  const [refNumber, setRefNumber]     = useState('')
  const [loading, setLoading]         = useState(false)
  const [dataLoading, setDataLoading] = useState(true)
  const [dataError, setDataError]     = useState<string | null>(null)
  const [cvFile, setCvFile]           = useState<File | null>(null)
  const [cvError, setCvError]         = useState('')

  const { register, handleSubmit, control, formState: { errors }, setError, watch } =
    useForm<FormData>({ resolver: zodResolver(schema) })

  const bioValue = watch('bio') ?? ''

  // Maps zod sentinel values and setError messages to translated strings.
  const getErr = (msg: string | undefined): string | null => {
    if (!msg) return null
    if (msg === 'ERR_REQUIRED') return t.careers_required
    if (msg === 'ERR_MOBILE')   return t.careers_mobileInvalid
    if (msg === 'ERR_EMAIL')    return t.careers_emailInvalid
    return msg // already a translated string (set via setError)
  }

  const fetchData = async () => {
    setDataLoading(true)
    setDataError(null)
    try {
      const [b, s, p, n] = await getSettingsPublic()
      setBranches(b.data); setSpecialities(s.data); setProfessions(p.data); setNationalities(n.data)
    } catch {
      setDataError(t.careers_loadFailed)
    } finally {
      setDataLoading(false)
    }
  }

  useEffect(() => { fetchData() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setCvError('')
    if (!file) { setCvFile(null); return }
    if (file.type !== 'application/pdf') { setCvError(t.careers_cvPdfOnly); setCvFile(null); return }
    if (file.size > 5 * 1024 * 1024) { setCvError(t.careers_cvTooBig); setCvFile(null); return }
    setCvFile(file)
  }

  const onSubmit = async (data: FormData) => {
    if (!cvFile) { setCvError(t.careers_cvRequired); return }
    setLoading(true)
    try {
      const [em, mob] = await Promise.all([checkEmail(data.email), checkMobile(data.mobile)])
      if (em.data.exists)  { setError('email',  { message: t.careers_emailExists });  setLoading(false); return }
      if (mob.data.exists) { setError('mobile', { message: t.careers_mobileExists }); setLoading(false); return }
      const fd = new FormData()
      Object.entries(data).forEach(([k, v]) => fd.append(k, String(v ?? '')))
      fd.append('language', lang)
      fd.append('cv', cvFile)
      const res = await submitApplication(fd)
      setRefNumber(res.data.referenceNumber)
      setSubmitted(true)
    } catch {
      toast.error(t.careers_error)
    } finally {
      setLoading(false)
    }
  }

  const errCls = 'text-red-500 text-xs mt-1'
  const nameFlds = [
    { key: 'firstName',       label: t.careers_firstName },
    { key: 'fatherName',      label: t.careers_fatherName },
    { key: 'grandfatherName', label: t.careers_grandfatherName },
    { key: 'familyName',      label: t.careers_familyName },
  ] as const

  if (submitted) return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-white bubble-bg flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-10 max-w-md w-full text-center relative z-10">
        <div className="w-16 h-16 rounded-full bg-brand-green flex items-center justify-center mx-auto mb-4" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-3">{t.careers_successTitle}</h1>
        <p className="text-gray-500 mb-5">{t.careers_successMsg}</p>
        <div className="bg-brand-blue-light rounded-xl p-4">
          <p className="text-xs text-gray-500 mb-1">{t.careers_refLabel}</p>
          <p className="text-lg font-mono font-bold text-brand-blue">{refNumber}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-white bubble-bg">
      <Toaster
        position="top-center"
        toastOptions={{
          success: { style: { background: '#36A680', color: 'white' }, iconTheme: { primary: 'white', secondary: '#36A680' } },
          error:   { style: { background: '#ef4444', color: 'white' } },
          style:   { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        }}
      />

      {/* Header */}
      <header className="bg-white border-b border-gray-100 shadow-sm px-6 py-4 flex items-center justify-between relative z-10">
        <Image src="/malahi-logo.svg" alt="Malahi" width={100} height={40} className="h-10 w-auto" />
        <div className="flex gap-2">
          {(['en', 'ar'] as const).map(l => (
            <button key={l} onClick={() => setLang(l)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${lang === l ? 'bg-brand-blue text-white' : 'text-gray-500 border border-gray-200 hover:border-brand-blue hover:text-brand-blue'}`}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-10 relative z-10">
        {/* Hero */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-brand-blue mb-2">{t.careers_heading}</h1>
          <p className="text-gray-500">{t.careers_sub}</p>
          <div className="flex justify-center mt-3" aria-hidden="true">
            <div style={{ width: 48, height: 14, borderRadius: '0 0 28px 28px', border: '3px solid #36A680', borderTop: 'none', display: 'inline-block' }} />
          </div>
        </div>

        {/* Data load error banner */}
        {dataError && (
          <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-4">
            <p className="text-sm text-red-700">{dataError}</p>
            <button onClick={fetchData} className="btn-secondary text-xs px-3 py-1.5 flex-shrink-0">
              {t.careers_retryLoad}
            </button>
          </div>
        )}

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 relative overflow-hidden">
          <div className="h-1 w-full bg-brand-blue" />
          <div className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate aria-label={t.careers_heading}>

              {/* Name fields — stacked on mobile, 2-up on sm+ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {nameFlds.map(({ key, label }) => (
                  <div key={key}>
                    <label htmlFor={key} className="block text-sm font-medium text-gray-700 mb-1">
                      {label} <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id={key}
                      {...register(key)}
                      className="inp"
                      aria-required="true"
                      aria-invalid={!!errors[key]}
                      aria-describedby={errors[key] ? `${key}-err` : undefined}
                    />
                    {errors[key] && (
                      <p id={`${key}-err`} role="alert" className={errCls}>
                        {getErr(errors[key]?.message)}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Mobile + Email — stacked on mobile, 2-up on sm+ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.careers_mobile} <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <div className={`w-full border rounded-xl bg-white transition-colors focus-within:ring-2 focus-within:ring-brand-blue/30 focus-within:border-brand-blue ${errors.mobile ? 'border-red-400 bg-red-50 focus-within:ring-red-300' : 'border-gray-200'}`}
                    dir="ltr"
                    aria-invalid={!!errors.mobile}
                    aria-describedby={errors.mobile ? 'mobile-err' : undefined}
                  >
                    <Controller
                      name="mobile"
                      control={control}
                      render={({ field }) => (
                        <PhoneInput
                          value={field.value ?? ''}
                          onChange={(_value, formattedValue) => field.onChange(formattedValue)}
                          defaultCountry="SA"
                          showIcon={false}
                          className="px-3.5 py-2.5 h-auto"
                        />
                      )}
                    />
                  </div>
                  {errors.mobile && (
                    <p id="mobile-err" role="alert" className={errCls}>
                      {getErr(errors.mobile.message)}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    {t.careers_email} <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="email"
                    {...register('email')}
                    type="email"
                    dir="ltr"
                    className="inp"
                    aria-required="true"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-err' : undefined}
                  />
                  {errors.email && (
                    <p id="email-err" role="alert" className={errCls}>
                      {getErr(errors.email.message)}
                    </p>
                  )}
                </div>
              </div>

              {/* Dropdowns — stacked on mobile, 2-up on sm+ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {([
                  ['nationalityId', t.careers_nationality, nationalities],
                  ['branchId',      t.careers_branch,      branches],
                  ['specialityId',  t.careers_speciality,  specialities],
                  ['professionId',  t.careers_profession,  professions],
                ] as const).map(([field, label, opts]) => (
                  <div key={field}>
                    <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
                      {label} <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <select
                      id={field}
                      {...register(field)}
                      className="inp"
                      disabled={dataLoading}
                      aria-required="true"
                      aria-invalid={!!errors[field]}
                      aria-describedby={errors[field] ? `${field}-err` : undefined}
                    >
                      <option value={0}>
                        {dataLoading ? t.careers_optionsLoading : t.careers_select}
                      </option>
                      {(opts as LookupItem[]).map((o) => (
                        <option key={o.id} value={o.id}>
                          {isRtl ? o.nameAr : o.nameEn}
                        </option>
                      ))}
                    </select>
                    {errors[field] && (
                      <p id={`${field}-err`} role="alert" className={errCls}>
                        {getErr(errors[field]?.message)}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Bio with character counter */}
              <div>
                <div className="flex justify-between items-baseline mb-1">
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                    {t.careers_bio}
                  </label>
                  <span className="text-xs text-gray-400" aria-live="polite" aria-atomic="true">
                    {bioValue.length}/500
                  </span>
                </div>
                <textarea
                  id="bio"
                  {...register('bio')}
                  rows={3}
                  maxLength={500}
                  placeholder={t.careers_bioPlaceholder}
                  className="inp resize-none"
                />
              </div>

              {/* CV upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.careers_cv} <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <label className={`flex items-center gap-3 cursor-pointer rounded-xl border-2 border-dashed px-4 py-4 transition-colors ${cvFile ? 'border-brand-green bg-green-50' : 'border-gray-200 hover:border-brand-blue bg-gray-50'}`}>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="sr-only"
                    onChange={handleCvChange}
                    aria-label={t.careers_cv}
                  />
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={cvFile ? '#36A680' : '#9CA3AF'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                  </svg>
                  <span className={`text-sm truncate ${cvFile ? 'text-brand-green font-medium' : 'text-gray-400'}`}>
                    {cvFile ? cvFile.name : t.careers_cvDrop}
                  </span>
                </label>
                {cvError && <p role="alert" className={errCls}>{cvError}</p>}
              </div>

              <button
                type="submit"
                disabled={loading || dataLoading}
                className="btn-primary w-full py-3 text-base font-bold"
              >
                {loading ? t.careers_submitting : t.careers_submit}
              </button>
            </form>
          </div>
        </div>
      </div>

      <span className="bubble-yellow" style={{ top: '15%', right: '-40px' }} aria-hidden="true" />
    </div>
  )
}
