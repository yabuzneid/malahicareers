'use client'
import { Toaster } from 'react-hot-toast'
import SettingsLayout from '@/components/admin/SettingsLayout'
import LookupSettings from '@/components/admin/LookupSettings'
import { getProfessions, createProfession, updateProfession, toggleProfession } from '@/lib/api'
import { useLang } from '@/lib/langContext'

export default function ProfessionsPage() {
  const { t } = useLang()
  return (
    <SettingsLayout>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        success: { style: { background: '#36A680', color: 'white' } },
        error: { style: { background: '#ef4444', color: 'white' } },
      }} />
      <LookupSettings
        title={t.layout_settingsProfessions}
        load={getProfessions}
        create={createProfession}
        update={updateProfession}
        toggle={toggleProfession}
      />
    </SettingsLayout>
  )
}
