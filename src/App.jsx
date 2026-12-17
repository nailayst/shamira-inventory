
import { Routes, Route, Navigate } from 'react-router-dom'

import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Products from './pages/Products'
import Suppliers from './pages/Suppliers'
import Receivings from './pages/Receivings'
import Outgoings from './pages/Outgoings'
import StockOpnames from './pages/StockOpnames'
import Mutations from './pages/Mutations'
import StockMonitoring from './pages/StockMonitoring'
import RestockRequests from './pages/RestockRequests'
import RestockApprovals from './pages/RestockApprovals'
import StockAvailability from './pages/StockAvailability'
import Profile from './pages/Profile'

import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Routes>

      {/* PUBLIC ROUTE */}

      <Route path="/login" element={<Login />} />

      {/* PROTECTED ROUTES */}

      <Route element={<ProtectedRoute />}>

        <Route element={<DashboardLayout />}>

          {/* SEMUA ROLE */}

          <Route index element={<Dashboard />} />

          <Route
            path="profil"
            element={<Profile />}
          />

          {/* STAF GUDANG */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={['Staf Gudang']}
              />
            }
          >

            <Route
              path="produk"
              element={<Products />}
            />

            <Route
              path="supplier"
              element={<Suppliers />}
            />

            <Route
              path="penerimaan"
              element={<Receivings />}
            />

            <Route
              path="barang-keluar"
              element={<Outgoings />}
            />

            <Route
              path="stok-opname"
              element={<StockOpnames />}
            />

            <Route
              path="pengajuan-restock"
              element={<RestockRequests />}
            />

          </Route>

          {/* STAF GUDANG DAN OWNER */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={['Staf Gudang', 'Owner']}
              />
            }
          >

            <Route
              path="monitoring-stok"
              element={<StockMonitoring />}
            />

            <Route
              path="riwayat-mutasi"
              element={<Mutations />}
            />

          </Route>

          {/* OWNER */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={['Owner']}
              />
            }
          >

            <Route
              path="persetujuan-restock"
              element={<RestockApprovals />}
            />

          </Route>

          {/* STAF PENJUALAN */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={['Staf Penjualan']}
              />
            }
          >

            <Route
              path="ketersediaan-stok"
              element={<StockAvailability />}
            />

          </Route>

        </Route>

      </Route>

      {/* FALLBACK ROUTE */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  )
}
