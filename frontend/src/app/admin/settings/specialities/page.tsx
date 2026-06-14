'use client'
import { Toaster } from 'react-hot-toast'
import SettingsLayout from '@/components/admin/SettingsLayout'
import LookupSettings from '@/components/admin/LookupSettings'
import { getSpecialities, createSpeciality, updateSpeciality, toggleSpeciality } from '@/lib/api'
import { useLang } from '@/lib/langContext'

export default function SpecialitiesPage() {
  const { t } = useLang()
  return (
    <SettingsLayout>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        success: { style: { background: '#36A680', color: 'white' } },
        error: { style: { background: '#ef4444', color: 'white' } },
      }} />
      <LookupSettings
        title={t.layout_settingsSpecialities}
        load={getSpecialities}
        create={createSpeciality}
        update={updateSpeciality}
        toggle={toggleSpeciality}
      />
    </SettingsLayout>
  )
}
