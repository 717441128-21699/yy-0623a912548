import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/Layout'
import ImportPage from '@/pages/ImportPage'
import GroupPage from '@/pages/GroupPage'
import VerifyPage from '@/pages/VerifyPage'
import ComparePage from '@/pages/ComparePage'
import SensitivePage from '@/pages/SensitivePage'
import ExportPage from '@/pages/ExportPage'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/import" replace />} />
          <Route path="import" element={<ImportPage />} />
          <Route path="group" element={<GroupPage />} />
          <Route path="verify" element={<VerifyPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="sensitive" element={<SensitivePage />} />
          <Route path="export" element={<ExportPage />} />
        </Route>
      </Routes>
    </Router>
  )
}
