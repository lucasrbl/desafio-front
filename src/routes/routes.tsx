import { Navigate, Route, Routes } from 'react-router-dom'
import { CreateAdModal, Layout } from '@/components'
import { AdsListPage } from '@/pages/AdsListPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/anuncios" replace />} />
        <Route path="/anuncios" element={<AdsListPage />}>
          <Route path="novo" element={<CreateAdModal />} />
        </Route>
        <Route path="*" element={<Navigate to="/anuncios" replace />} />
      </Route>
    </Routes>
  )
}
