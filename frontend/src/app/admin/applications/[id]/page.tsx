'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AdminLayout from '@/components/admin/AdminLayout'
import { getApplication, updateApplication, getStatuses, getApplicationNotes, addApplicationNote, downloadCv } from '@/lib/api'
import type { ApplicationDetail, StatusItem, ApplicationNote } from '@/types'
import toast, { Toaster } from 'react-hot-toast'
import { useLang } from '@/lib/langContext'

export default function ApplicationDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { t, lang } = useLang()
  const [app, setApp] = useState<ApplicationDetail | null>(null)
  const [statuses, setStatuses] = useState<StatusItem[]>([])
  const [noteHistory, setNoteHistory] = useState<ApplicationNote[]>([])
  const [newNote, setNewNote] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([getApplication(Number(id)), getStatuses(), getApplicationNotes(Number(id))]).then(([a, s, n]) => {
      setApp(a.data); setStatuses(s.data); setNoteHistory(n.data)
    })
  }, [id])

  const handleAddNote = async () => {
    if (!newNote.trim()) return
    setAddingNote(true)
    try {
      const res = await addApplicationNote(Number(id), newNote.trim())
      setNoteHistory(prev => [res.data, ...prev])
      setNewNote('')
      toast.success(t.appDetail_noteAdded)
    } catch { toast.error(t.appDetail_noteError) }
    finally { setAddingNote(false) }
  }

  const handleDownloadCv = async () => {
    try {
      const res = await downloadCv(Number(id))
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = app?.cvFileName ?? `cv-${id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch { toast.error(t.appDetail_saveError) }
  }

  const update = async (patch: Record<string, unknown>) => {
    setSaving(true)
    try {
      await updateApplication(Number(id), patch)
      const res = await getApplication(Number(id))
      setApp(res.data); toast.success(t.appDetail_saved)
    } catch { toast.error(t.appDetail_saveError) } finally { setSaving(false) }
  }

  if (!app) return <AdminLayout><div className="p-6 text-gray-400">{t.loading}</div></AdminLayout>

  const fields: [string, string][] = [
    [t.appDetail_reference,         app.referenceNumber],
    [t.appDetail_submissionDate,     new Date(app.submittedAt).toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'})],
    [t.appDetail_firstName,          app.firstName],
    [t.appDetail_fatherName,         app.fatherName],
    [t.appDetail_grandfatherName,    app.grandfatherName],
    [t.appDetail_familyName,         app.familyName],
    [t.appDetail_mobile,             app.mobile],
    [t.appDetail_email,              app.email],
    [t.appDetail_nationality,        app.nationality],
    [t.appDetail_speciality,         app.speciality],
    [t.appDetail_profession,         app.profession],
    [t.appDetail_branch,             app.branch],
  ]

  return (
    <AdminLayout>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        success: { style: { background: '#36A680', color: 'white' } },
        error: { style: { background: '#ef4444', color: 'white' } },
      }} />
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-brand-blue/60 hover:text-brand-blue transition-colors text-sm font-medium">{t.appDetail_back}</button>
          <span className="text-gray-300">/</span>
          <h1 className="text-xl font-bold text-gray-800">{app.fullName}</h1>
          {app.isShortlisted && <span className="text-brand-yellow text-xl">⭐</span>}
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left: Application Details */}
          <div className="col-span-2 space-y-5">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-xs font-semibold text-brand-blue/60 uppercase tracking-wide mb-4">{t.appDetail_personalInfo}</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                    <p className="font-medium text-gray-800">{value}</p>
                  </div>
                ))}
                {app.bio && (
                  <div className="col-span-2">
                    <p className="text-xs text-gray-400 mb-0.5">{t.appDetail_bio}</p>
                    <p className="text-gray-700 whitespace-pre-wrap">{app.bio}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">{t.appDetail_cvResume}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{app.cvFileName ?? '—'}</p>
                </div>
              </div>
              {app.cvFileName
                ? <button onClick={handleDownloadCv} className="btn-secondary">{t.appDetail_downloadPdf}</button>
                : <span className="text-xs text-gray-400 italic">No CV uploaded</span>
              }
            </div>

            {app.lastUpdatedBy && (
              <p className="text-xs text-gray-400">
                {t.appDetail_lastUpdatedBy} <strong>{app.lastUpdatedBy}</strong> {t.appDetail_on} {app.lastUpdatedAt ? new Date(app.lastUpdatedAt).toLocaleDateString() : ''}
              </p>
            )}
          </div>

          {/* Right: Actions */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-xs font-semibold text-brand-blue/60 uppercase tracking-wide mb-3">{t.appDetail_status}</h2>
              <select value={app.statusId}
                onChange={e => update({ statusId: Number(e.target.value) })}
                className="inp">
                {statuses.map(s => <option key={s.id} value={s.id}>{lang === 'ar' ? s.nameAr : s.nameEn}</option>)}
              </select>
              <div className="mt-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold text-white" style={{backgroundColor:app.statusColor}}>{statuses.find(s => s.id === app.statusId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] ?? app.status}</span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-xs font-semibold text-brand-blue/60 uppercase tracking-wide mb-3">{t.appDetail_shortlist}</h2>
              <button onClick={() => update({isShortlisted: !app.isShortlisted})}
                className={`w-full py-2 rounded-xl text-sm font-semibold transition-all ${app.isShortlisted ? 'bg-brand-yellow/20 text-amber-700 hover:bg-brand-yellow/30' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {app.isShortlisted ? t.appDetail_shortlisted : t.appDetail_addToShortlist}
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-xs font-semibold text-brand-blue/60 uppercase tracking-wide mb-3">{t.appDetail_adminNotes}</h2>
              <textarea value={newNote} onChange={e => setNewNote(e.target.value)} rows={3}
                placeholder={t.appDetail_notePlaceholder}
                className="inp resize-none" />
              <button onClick={handleAddNote} disabled={addingNote || !newNote.trim()}
                className="btn-primary w-full mt-2 py-2">
                {addingNote ? t.appDetail_adding : t.appDetail_addNote}
              </button>
              {noteHistory.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {noteHistory.map(note => (
                    <div key={note.id} className="border-l-2 border-brand-blue/20 pl-3">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.content}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {note.authorName} &middot;{' '}
                        {new Date(note.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 mt-3">{t.appDetail_noNotes}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
