import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const pageTitles = {
  '/': 'Dashboard',
  '/produk': 'Data Produk',
  '/supplier': 'Data Supplier',
  '/penerimaan': 'Penerimaan Barang',
  '/barang-keluar': 'Barang Keluar',
  '/stok-opname': 'Stok Opname',
  '/riwayat-mutasi': 'Riwayat Mutasi',
  '/monitoring-stok': 'Monitoring Stok',
  '/pengajuan-restock': 'Pengajuan Restock',
  '/persetujuan-restock': 'Persetujuan Restock',
  '/ketersediaan-stok': 'Ketersediaan Stok',
  '/profil': 'Profil Akun',
}

export default function Navbar({ onMenuClick }) {
  const location = useLocation()
  const { profile, role } = useAuth()

  const userName = profile?.nama_user || 'Pengguna'

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()

  return (
    <header className="navbar">

      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Buka menu"
        >
          <Menu size={24} />
        </button>

        <h3>
          {pageTitles[location.pathname] || 'Inventaris'}
        </h3>
      </div>

      <div className="navbar-user">

        <div className="user-avatar">
          {initials}
        </div>

        <div className="user-info">
          <strong>{userName}</strong>
          <span>{role || 'Pengguna'}</span>
        </div>

      </div>
    </header>
  )
}