import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import SalonDetail from './pages/SalonDetail.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import AdminPanel from './pages/AdminPanel.jsx'
import RestaurantDashboard from './pages/RestaurantDashboard.jsx'
import Gerants from './pages/Gerants.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/salon/:id" element={<SalonDetail />} />
        <Route path="/categorie/:slug" element={<CategoryPage />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/dashboard" element={<RestaurantDashboard />} />
        <Route path="/gerants" element={<Gerants />} />
        {/* Alias legacy */}
        <Route path="/restaurateurs" element={<Gerants />} />
      </Routes>
    </>
  )
}
