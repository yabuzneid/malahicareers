'use client'
import AdminLayout from './AdminLayout'

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminLayout>
      <div className="p-6 max-w-3xl mx-auto">
        {children}
      </div>
    </AdminLayout>
  )
}
