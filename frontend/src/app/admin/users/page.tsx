'use client'
import { useState, useEffect, useRef } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { getUsers, createUser, updateUser, deactivateUser, activateUser } from '@/lib/api'
import type { AdminUser } from '@/types'
import toast, { Toaster } from 'react-hot-toast'
import { useLang } from '@/lib/langContext'

type FormErrors = { name?: string; email?: string; password?: string }

const BLANK = { name: '', email: '', password: '', role: 'Reviewer' }

export default function UsersPage() {
  const { t } = useLang()
  const formRef = useRef<HTMLDivElement>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [form, setForm] = useState(BLANK)
  const [editId, setEditId] = useState<string | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const load = () => getUsers().then(r => setUsers(r.data))
  useEffect(() => { load() }, [])

  const validate = (isEdit: boolean): boolean => {
    const e: FormErrors = {}
    if (!form.name.trim()) e.name = t.users_fullNameRequired
    if (!form.email.trim()) e.email = t.users_emailRequired
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t.users_emailInvalid
    if (!isEdit) {
      if (!form.password) e.password = t.users_passwordRequired
      else if (form.password.length < 8) e.password = t.users_passwordMin
    } else if (form.password && form.password.length < 8) {
      e.password = t.users_passwordMin
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const setField = (field: keyof typeof form, value: string) => {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field as keyof FormErrors]) setErrors(e => ({ ...e, [field]: undefined }))
  }

  const inputClass = (field: keyof FormErrors) =>
    `inp${errors[field] ? ' inp-error' : ''}`

  const startEdit = (u: AdminUser) => {
    setEditId(u.id)
    setForm({ name: u.name, email: u.email, password: '', role: u.role })
    setErrors({})
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const cancelEdit = () => {
    setEditId(null)
    setForm(BLANK)
    setErrors({})
  }

  const save = async () => {
    const isEdit = editId !== null
    if (!validate(isEdit)) return
    setSaving(true)
    try {
      if (isEdit) {
        const payload: Record<string, unknown> = { name: form.name, email: form.email, role: form.role }
        if (form.password) payload.password = form.password
        await updateUser(editId, payload)
        toast.success(t.users_userUpdated)
        cancelEdit()
      } else {
        await createUser(form)
        setForm(BLANK)
        setErrors({})
        toast.success(t.users_userCreated)
      }
      load()
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } }
      toast.error(err?.response?.data?.message || t.users_failed)
    } finally { setSaving(false) }
  }

  return (
    <AdminLayout>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        success: { style: { background: '#36A680', color: 'white' } },
        error: { style: { background: '#ef4444', color: 'white' } },
      }} />
      <div className="p-6 max-w-3xl mx-auto">
        <h1 className="text-xl font-bold text-gray-800 mb-6">{t.users_title}</h1>

        <div ref={formRef} className="bg-white rounded-xl border border-gray-200 p-5 mb-5">
          <h2 className="text-xs font-semibold text-brand-blue/60 uppercase tracking-wide mb-4">
            {editId ? t.users_editTitle : t.users_createTitle}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t.users_fullName} <span className="text-red-500">*</span></label>
              <input
                value={form.name}
                onChange={e => setField('name', e.target.value)}
                placeholder={t.users_fullNamePlaceholder}
                className={inputClass('name')}
              />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t.users_email} <span className="text-red-500">*</span></label>
              <input
                type="email"
                value={form.email}
                onChange={e => setField('email', e.target.value)}
                placeholder={t.users_emailPlaceholder}
                className={inputClass('email')}
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                {editId ? t.users_newPassword : <>{t.users_password} <span className="text-red-500">*</span></>}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setField('password', e.target.value)}
                placeholder={editId ? t.users_newPasswordPlaceholder : t.users_passwordPlaceholder}
                className={inputClass('password')}
              />
              {errors.password
                ? <p className="mt-1 text-xs text-red-500">{errors.password}</p>
                : <p className="mt-1 text-xs text-gray-400">{t.users_passwordHint}</p>
              }
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t.users_role} <span className="text-red-500">*</span></label>
              <select
                value={form.role}
                onChange={e => setField('role', e.target.value)}
                className="inp"
              >
                <option value="Reviewer">{t.users_roleReviewer}</option>
                <option value="SuperAdmin">{t.users_roleSuperAdmin}</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <button onClick={save} disabled={saving} className="btn-primary">
              {saving ? t.users_saving : editId ? t.users_editUser : t.users_createUser}
            </button>
            {editId && (
              <button onClick={cancelEdit} className="text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors">
                {t.users_cancelEdit}
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {users.map(u => (
            <div key={u.id} className={`flex items-center justify-between px-5 py-4 transition-colors ${editId === u.id ? 'bg-blue-50' : ''}`}>
              <div>
                <p className="text-sm font-medium text-gray-800">{u.name}</p>
                <p className="text-xs text-gray-400">{u.email} · <span className="font-medium">{u.role}</span></p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${u.isActive ? 'bg-brand-green-light text-brand-green' : 'bg-red-100 text-red-500'}`}>
                  {u.isActive ? t.active : t.inactive}
                </span>
                <button onClick={() => startEdit(u)}
                  className="text-xs text-brand-blue hover:text-brand-blue/70 transition-colors font-medium">
                  {t.edit}
                </button>
                <button onClick={() => (u.isActive ? deactivateUser(u.id) : activateUser(u.id)).then(load)}
                  className="text-xs text-gray-400 hover:text-brand-blue transition-colors font-medium">
                  {u.isActive ? t.users_deactivate : t.users_activate}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  )
}
