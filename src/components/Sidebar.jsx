import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Truck,
  PackagePlus,
  PackageMinus,
  ClipboardCheck,
  ArrowLeftRight,
  Warehouse,
  ClipboardList,
  UserCircle,
  LogOut,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const menus = [
  {
    name: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
    roles: ['Staf Gudang', 'Owner', 'Staf Penjualan'],
  },
  {
    name: 'Data Produk',
    path: '/produk',
    icon: Package,
    roles: ['Staf Gudang'],
  },
  {
    name: 'Data Supplier',
    path: '/supplier',
    icon: Truck,
    roles: ['Staf Gudang'],
  },
  {
    name: 'Penerimaan Barang',
    path: '/penerimaan',
    icon: PackagePlus,
    roles: ['Staf Gudang'],
  },
  {
    name: 'Barang Keluar',
    path: '/barang-keluar',
    icon: PackageMinus,
    roles: ['Staf Gudang'],
  },
  {
    name: 'Stok Opname',
    path: '/stok-opname',
    icon: ClipboardCheck,
    roles: ['Staf Gudang'],
  },
  {
    name: 'Riwayat Mutasi',
    path: '/riwayat-mutasi',
    icon: ArrowLeftRight,
    roles: ['Staf Gudang', 'Owner'],
  },
  {
    name: 'Monitoring Stok',
    path: '/monitoring-stok',
    icon: Warehouse,
    roles: ['Staf Gudang', 'Owner'],
  },
  {
    name: 'Pengajuan Restock',
    path: '/pengajuan-restock',
    icon: ClipboardList,
    roles: ['Staf Gudang'],
  },
  {
    name: 'Persetujuan Restock',
    path: '/persetujuan-restock',
    icon: ClipboardCheck,
    roles: ['Owner'],
  },
  {
    name: 'Ketersediaan Stok',
    path: '/ketersediaan-stok',
    icon: Package,
    roles: ['Staf Penjualan'],
  },
]

export default function Sidebar({ isOpen, onClose }) {
  const { role, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const visibleMenus = menus.filter(
    (menu) => menu.roles.includes(role)
  )

  async function handleLogout() {
    if (isLoggingOut) return

    const confirmed = window.confirm(
      'Apakah Anda yakin ingin keluar dari sistem?'
    )

    if (!confirmed) return

    setIsLoggingOut(true)

    try {
      await logout()
      onClose()
      navigate('/login', { replace: true })
    } catch {
      alert('Gagal keluar. Silakan coba kembali.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>

      <div className="sidebar-brand">
        <div>
          <h2>SHAMIRA</h2>
          <p>Daily Wear · Inventory</p>
        </div>

        <button
          className="sidebar-close"
          onClick={onClose}
          aria-label="Tutup menu"
        >
          <X size={22} />
        </button>
      </div>

      <nav className="sidebar-menu">
        <p className="menu-label">MENU UTAMA</p>

        {visibleMenus.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `menu-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">

        <NavLink
          to="/profil"
          onClick={onClose}
          className={({ isActive }) =>
            `menu-item ${isActive ? 'active' : ''}`
          }
        >
          <UserCircle size={19} />
          <span>Profil Akun</span>
        </NavLink>

        <button
          type="button"
          className="menu-item logout-menu"
          onClick={handleLogout}
          disabled={isLoggingOut}
          style={{
            width: '100%',
            border: 'none',
            background: 'transparent',
            font: 'inherit',
            textAlign: 'left',
            cursor: isLoggingOut ? 'wait' : 'pointer',
            color: '#fca5a5',
          }}
        >
          <LogOut size={19} />

          <span>
            {isLoggingOut ? 'Keluar...' : 'Logout'}
          </span>
        </button>

      </div>
    </aside>
  )
}