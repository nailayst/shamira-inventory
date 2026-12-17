
import { useEffect, useState } from 'react'

import {
  Search,
  RefreshCw,
  Package,
  CheckCircle,
  AlertTriangle,
  XCircle,
} from 'lucide-react'

import {
  getStockAvailability,
} from '../services/stockAvailabilityService'

import '../styles/stockAvailability.css'


// =============================================
// COMPONENT
// =============================================

export default function StockAvailability() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')


  // =============================================
  // LOAD DATA
  // =============================================

  async function loadData() {
    try {
      setLoading(true)
      setError('')

      const data = await getStockAvailability()

      setProducts(data)

    } catch (err) {
      setError(
        err.message ||
        'Gagal memuat data ketersediaan stok.'
      )

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])


  // =============================================
  // HELPERS
  // =============================================

  function formatNumber(value) {
    return Number(value || 0)
      .toLocaleString('id-ID')
  }

  function getStatusClass(status) {
    switch (status) {
      case 'Aman':
        return 'safe'

      case 'Menipis':
        return 'low'

      case 'Habis':
        return 'empty'

      default:
        return ''
    }
  }


  // =============================================
  // SUMMARY
  // =============================================

  const totalProducts = products.length

  const safeProducts = products.filter(
    (item) => item.status_stok === 'Aman'
  ).length

  const lowProducts = products.filter(
    (item) => item.status_stok === 'Menipis'
  ).length

  const emptyProducts = products.filter(
    (item) => item.status_stok === 'Habis'
  ).length

  const summaryCards = [
    {
      title: 'Total Produk',
      value: totalProducts,
      description: 'Seluruh jenis produk',
      icon: Package,
      color: 'blue',
    },
    {
      title: 'Stok Aman',
      value: safeProducts,
      description: 'Persediaan mencukupi',
      icon: CheckCircle,
      color: 'green',
    },
    {
      title: 'Stok Menipis',
      value: lowProducts,
      description: 'Persediaan terbatas',
      icon: AlertTriangle,
      color: 'orange',
    },
    {
      title: 'Stok Habis',
      value: emptyProducts,
      description: 'Produk tidak tersedia',
      icon: XCircle,
      color: 'red',
    },
  ]


  // =============================================
  // CATEGORY OPTIONS
  // =============================================

  const categories = [
    ...new Set(
      products
        .map((item) => item.nama_kategori)
        .filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b, 'id'))


  // =============================================
  // SEARCH AND FILTER
  // =============================================

  const filteredProducts = products.filter((product) => {
    const keyword = search.trim().toLowerCase()

    const matchesSearch =
      !keyword ||
      (product.nama_produk || '')
        .toLowerCase()
        .includes(keyword) ||
      (product.sku || '')
        .toLowerCase()
        .includes(keyword)

    const matchesCategory =
      !categoryFilter ||
      product.nama_kategori === categoryFilter

    const matchesStatus =
      !statusFilter ||
      product.status_stok === statusFilter

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStatus
    )
  })


  // =============================================
  // PAGE
  // =============================================

  return (
    <div className="availability-page">

      {/* PAGE HEADER */}

      <div className="availability-header">

        <div>
          <h1>Ketersediaan Stok</h1>

          <p>
            Pantau ketersediaan persediaan produk
            untuk mendukung aktivitas penjualan.
          </p>
        </div>

      </div>


      {/* SUMMARY CARDS */}

      <div className="availability-summary">

        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              className="availability-stat-card"
              key={card.title}
            >

              <div
                className={`availability-stat-icon ${card.color}`}
              >
                <Icon size={25} />
              </div>

              <div className="availability-stat-content">

                <p>{card.title}</p>

                <h2>
                  {loading || error
                    ? '—'
                    : formatNumber(card.value)}
                </h2>

                <span>{card.description}</span>

              </div>

            </div>
          )
        })}

      </div>


      {/* ERROR MESSAGE */}

      {error && (
        <div
          className="products-error"
          role="alert"
        >
          {error}
        </div>
      )}


      {/* TABLE CARD */}

      <div className="availability-table-card">

        {/* TOOLBAR */}

        <div className="availability-toolbar">

          <div className="availability-search">

            <Search size={19} />

            <input
              type="text"
              placeholder="Cari nama produk atau SKU..."
              aria-label="Cari produk"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <select
            className="availability-filter"
            aria-label="Filter kategori"
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(event.target.value)
            }
          >

            <option value="">
              Semua Kategori
            </option>

            {categories.map((category) => (
              <option
                key={category}
                value={category}
              >
                {category}
              </option>
            ))}

          </select>

          <select
            className="availability-filter"
            aria-label="Filter status stok"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >

            <option value="">
              Semua Status
            </option>

            <option value="Aman">
              Aman
            </option>

            <option value="Menipis">
              Menipis
            </option>

            <option value="Habis">
              Habis
            </option>

          </select>

          <button
            type="button"
            className="product-refresh"
            disabled={loading}
            onClick={() => {
              setSearch('')
              setCategoryFilter('')
              setStatusFilter('')
            }}
          >
            Reset Filter
          </button>

          <button
            type="button"
            className="product-refresh"
            disabled={loading}
            onClick={loadData}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>


        {/* TABLE */}

        <div className="availability-table-wrapper">

          <table className="availability-table">

            <thead>

              <tr>
                <th>No.</th>
                <th>SKU</th>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Satuan</th>
                <th>Stok Tersedia</th>
                <th>Status</th>
              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan={7}
                    className="availability-empty"
                  >
                    Memuat data ketersediaan stok...
                  </td>
                </tr>

              ) : error ? (

                <tr>
                  <td
                    colSpan={7}
                    className="availability-empty"
                  >
                    Data gagal dimuat. Silakan refresh.
                  </td>
                </tr>

              ) : filteredProducts.length === 0 ? (

                <tr>
                  <td
                    colSpan={7}
                    className="availability-empty"
                  >
                    {products.length === 0
                      ? 'Belum ada data produk.'
                      : 'Produk tidak ditemukan.'}
                  </td>
                </tr>

              ) : (

                filteredProducts.map((product, index) => (

                  <tr key={product.id_produk}>

                    <td>{index + 1}</td>

                    <td>
                      <strong>{product.sku}</strong>
                    </td>

                    <td>
                      {product.nama_produk}
                    </td>

                    <td>
                      {product.nama_kategori || '-'}
                    </td>

                    <td>
                      {product.nama_satuan || '-'}
                    </td>

                    <td>
                      <strong
                        className={`availability-stock ${getStatusClass(
                          product.status_stok
                        )}`}
                      >
                        {formatNumber(product.stok)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`availability-status ${getStatusClass(
                          product.status_stok
                        )}`}
                      >
                        {product.status_stok}
                      </span>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>


        {/* TABLE FOOTER */}

        <div className="availability-table-footer">

          {loading
            ? 'Memuat data...'
            : error
              ? 'Data tidak tersedia'
              : `Menampilkan ${filteredProducts.length} dari ${products.length} produk`}

        </div>

      </div>

    </div>
  )
}
