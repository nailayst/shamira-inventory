
import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'

import {
  Package,
  Boxes,
  AlertTriangle,
  PackageX,
  PackagePlus,
  PackageMinus,
  ClipboardCheck,
  ClipboardList,
  CheckCircle,
  Clock,
  ArrowLeftRight,
  RefreshCw,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'

import {
  getDashboardData,
} from '../services/dashboardService'

import '../styles/dashboard.css'

// =============================================
// FORMAT UTILITIES
// =============================================

function formatNumber(value) {
  return Number(value || 0).toLocaleString('id-ID')
}

function formatDate(value) {
  if (!value) return '-'

  return new Date(
    `${value}T00:00:00`
  ).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatReference(id) {
  return `RS-${String(id).padStart(3, '0')}`
}


// =============================================
// DASHBOARD PAGE
// =============================================

export default function Dashboard() {

  const { profile, role, user } = useAuth()

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const userId = user?.id

  const data =
    result?.role === role &&
    result?.userId === userId
      ? result.data
      : null

  const summary = data?.summary || {}

  const isWarehouse = role === 'Staf Gudang'
  const isOwner = role === 'Owner'
  const isSales = role === 'Staf Penjualan'


  // =============================================
  // LOAD DASHBOARD DATA
  // =============================================

  const loadData = useCallback(async (signal) => {

    if (!role || !userId) return

    setLoading(true)
    setError('')
    setResult(null)

    try {

      const dashboardData =
        await getDashboardData(role)

      if (!signal?.aborted) {
        setResult({
          role,
          userId,
          data: dashboardData,
        })
      }

    } catch (err) {

      if (!signal?.aborted) {
        setError(
          err.message ||
          'Gagal memuat data dashboard.'
        )
      }

    } finally {

      if (!signal?.aborted) {
        setLoading(false)
      }

    }

  }, [role, userId])


  useEffect(() => {

    const controller = new AbortController()

    loadData(controller.signal)

    return () => controller.abort()

  }, [loadData])


  // =============================================
  // DASHBOARD DESCRIPTION
  // =============================================

  const descriptions = {

    'Staf Gudang':
      'Pantau kondisi stok dan aktivitas operasional inventaris.',

    'Owner':
      'Pantau kondisi persediaan dan pengajuan restock toko.',

    'Staf Penjualan':
      'Pantau ketersediaan produk untuk mendukung aktivitas penjualan.',

  }


  // =============================================
  // KPI VALUE
  // =============================================

  function getValue(key) {

    if (loading || !data) return '—'

    return formatNumber(summary[key])

  }


  // =============================================
  // QUICK ACTION CONFIGURATION
  // =============================================

  const quickActions = {

    'Staf Gudang': [

      {
        label: 'Penerimaan Barang',
        path: '/penerimaan',
        icon: PackagePlus,
      },

      {
        label: 'Barang Keluar',
        path: '/barang-keluar',
        icon: PackageMinus,
      },

      {
        label: 'Stok Opname',
        path: '/stok-opname',
        icon: ClipboardCheck,
      },

      {
        label: 'Pengajuan Restock',
        path: '/pengajuan-restock',
        icon: ClipboardList,
      },

      {
        label: 'Monitoring Stok',
        path: '/monitoring-stok',
        icon: Boxes,
      },

    ],

    'Owner': [

      {
        label: 'Monitoring Stok',
        path: '/monitoring-stok',
        icon: Boxes,
      },

      {
        label: 'Riwayat Mutasi',
        path: '/riwayat-mutasi',
        icon: ArrowLeftRight,
      },

      {
        label: 'Persetujuan Restock',
        path: '/persetujuan-restock',
        icon: ClipboardCheck,
      },

    ],

    'Staf Penjualan': [

      {
        label: 'Ketersediaan Stok',
        path: '/ketersediaan-stok',
        icon: Package,
      },

    ],

  }


  // =============================================
  // TABLE DATA
  // =============================================

  const attentionProducts =
    data?.attentionProducts?.slice(0, 5) || []

  const pendingRestocks =
    data?.pendingRestocks?.slice(0, 5) || []

  const availableProducts =
    data?.products?.slice(0, 5) || []


  // =============================================
  // PAGE
  // =============================================

  return (

    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="page-header dashboard-header">

        <div>

          <h1>
            Selamat Datang, {
              profile?.nama_user || 'Pengguna'
            }
          </h1>

          <p>
            {descriptions[role] ||
              'Pantau kondisi inventaris Shamira Daily Wear.'}
          </p>

        </div>

        <button
          type="button"
          className="product-refresh"
          onClick={() => loadData()}
          disabled={loading}
          title="Perbarui data dashboard"
          aria-label="Perbarui data dashboard"
        >
          <RefreshCw size={18} />
        </button>

      </div>


      {/* ERROR NOTIFICATION */}

      {error && (

        <div
          className="products-error"
          role="alert"
        >
          {error}
        </div>

      )}


      {/* =========================================
          KPI CARDS
      ========================================== */}

      <div className="stats-grid">

        <StatCard
          title="Total Produk"
          value={getValue('totalProducts')}
          description="Produk terdaftar"
          icon={Package}
          variant="primary"
        />


        {/* STAF GUDANG */}

        {isWarehouse && (

          <StatCard
            title="Total Stok"
            value={getValue('totalStock')}
            description="Jumlah persediaan"
            icon={Boxes}
            variant="success"
          />

        )}


        {/* STAF PENJUALAN */}

        {isSales && (

          <StatCard
            title="Stok Aman"
            value={getValue('safeStock')}
            description="Produk dengan stok aman"
            icon={CheckCircle}
            variant="success"
          />

        )}


        {/* ALL ROLES */}

        <StatCard
          title="Stok Menipis"
          value={getValue('lowStock')}
          description="Produk perlu perhatian"
          icon={AlertTriangle}
          variant="warning"
        />

        <StatCard
          title="Stok Habis"
          value={getValue('emptyStock')}
          description="Produk dengan stok kosong"
          icon={PackageX}
          variant="danger"
        />


        {/* OWNER */}

        {isOwner && (

          <StatCard
            title="Restock Menunggu"
            value={getValue('pendingRestocks')}
            description="Menunggu persetujuan"
            icon={Clock}
            variant="warning"
          />

        )}

      </div>


      {/* =========================================
          STAF GUDANG TABLE
      ========================================== */}

      {isWarehouse && (

        <section className="content-card">

          <div className="card-header">

            <div>

              <h3>Produk Perlu Perhatian</h3>

              <p>
                Daftar produk dengan stok
                menipis atau habis.
              </p>

            </div>

            <Link
              to="/monitoring-stok"
              className="text-link"
            >
              Lihat Semua →
            </Link>

          </div>

          <div className="table-wrapper">

            <table className="data-table">

              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Nama Produk</th>
                  <th>Stok</th>
                  <th>Stok Minimum</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Memuat data produk...
                    </td>
                  </tr>

                ) : error ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Data produk gagal dimuat.
                    </td>
                  </tr>

                ) : attentionProducts.length === 0 ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Tidak ada produk dengan
                      stok menipis atau habis.
                    </td>
                  </tr>

                ) : (

                  attentionProducts.map((product) => (

                    <tr key={product.id_produk}>

                      <td>{product.sku}</td>

                      <td>{product.nama_produk}</td>

                      <td>
                        {formatNumber(product.stok)}
                      </td>

                      <td>
                        {formatNumber(
                          product.stok_minimum
                        )}
                      </td>

                      <td>
                        <StatusBadge
                          status={product.status_stok}
                        />
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

      )}


      {/* =========================================
          OWNER TABLE
      ========================================== */}

      {isOwner && (

        <section className="content-card">

          <div className="card-header">

            <div>

              <h3>
                Pengajuan Restock Menunggu
              </h3>

              <p>
                Daftar pengajuan yang membutuhkan
                persetujuan Owner.
              </p>

            </div>

            <Link
              to="/persetujuan-restock"
              className="text-link"
            >
              Lihat Semua →
            </Link>

          </div>

          <div className="table-wrapper">

            <table className="data-table">

              <thead>
                <tr>
                  <th>Referensi</th>
                  <th>Tanggal</th>
                  <th>Produk</th>
                  <th>Jumlah</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Memuat data pengajuan...
                    </td>
                  </tr>

                ) : error ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Data pengajuan gagal dimuat.
                    </td>
                  </tr>

                ) : pendingRestocks.length === 0 ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Tidak ada pengajuan restock
                      yang menunggu persetujuan.
                    </td>
                  </tr>

                ) : (

                  pendingRestocks.map((request) => {

                    const details =
                      request.detail_restock || []

                    const totalQuantity =
                      details.reduce(
                        (total, item) =>
                          total +
                          Number(
                            item.jumlah_pengajuan || 0
                          ),
                        0
                      )

                    const productNames = details
                      .map(
                        (item) =>
                          item.produk?.nama_produk ||
                          '-'
                      )
                      .join(', ')

                    return (

                      <tr key={request.id_pengajuan}>

                        <td>
                          {formatReference(
                            request.id_pengajuan
                          )}
                        </td>

                        <td>
                          {formatDate(
                            request.tanggal_pengajuan
                          )}
                        </td>

                        <td>{productNames || '-'}</td>

                        <td>
                          {formatNumber(totalQuantity)}
                        </td>

                        <td>
                          <StatusBadge
                            status={
                              request.status_pengajuan
                            }
                          />
                        </td>

                      </tr>

                    )

                  })

                )}

              </tbody>

            </table>

          </div>

        </section>

      )}


      {/* =========================================
          STAF PENJUALAN TABLE
      ========================================== */}

      {isSales && (

        <section className="content-card">

          <div className="card-header">

            <div>

              <h3>Ketersediaan Produk</h3>

              <p>
                Ringkasan stok produk yang
                tersedia di toko.
              </p>

            </div>

            <Link
              to="/ketersediaan-stok"
              className="text-link"
            >
              Lihat Semua →
            </Link>

          </div>

          <div className="table-wrapper">

            <table className="data-table">

              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Nama Produk</th>
                  <th>Kategori</th>
                  <th>Stok Tersedia</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Memuat data ketersediaan...
                    </td>
                  </tr>

                ) : error ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Data ketersediaan gagal dimuat.
                    </td>
                  </tr>

                ) : availableProducts.length === 0 ? (

                  <tr>
                    <td
                      colSpan={5}
                      className="empty-state"
                    >
                      Belum ada produk terdaftar.
                    </td>
                  </tr>

                ) : (

                  availableProducts.map((product) => (

                    <tr key={product.id_produk}>

                      <td>{product.sku}</td>

                      <td>{product.nama_produk}</td>

                      <td>
                        {product.nama_kategori || '-'}
                      </td>

                      <td>
                        {formatNumber(product.stok)}
                        {' '}
                        {product.nama_satuan || ''}
                      </td>

                      <td>
                        <StatusBadge
                          status={product.status_stok}
                        />
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

      )}


      {/* =========================================
          QUICK ACTIONS
      ========================================== */}

      <section className="content-card">

        <div className="card-header">

          <div>

            <h3>Akses Cepat</h3>

            <p>
              Akses langsung ke fitur sesuai
              hak akses Anda.
            </p>

          </div>

        </div>

        <div className="quick-actions">

          {(quickActions[role] || []).map(
            (action, index) => {

              const Icon = action.icon

              return (

                <Link
                  key={action.path}
                  to={action.path}
                  className={
                    index === 0
                      ? 'btn btn-primary'
                      : 'btn btn-secondary'
                  }
                >

                  <Icon size={18} />

                  {action.label}

                </Link>

              )

            }
          )}

        </div>

      </section>

    </div>

  )
}
