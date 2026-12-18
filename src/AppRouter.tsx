import { BrowserRouter, Route, Routes } from 'react-router'
import App from './App.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
