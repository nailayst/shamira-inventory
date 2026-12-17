
import { useEffect, useState } from 'react'

import {
  Search,
  RefreshCw,
  Package,
  PackageCheck,
  TriangleAlert,
  PackageX,
} from 'lucide-react'

import {
  getStockMonitoring,
  getMonitoringCategories,
  getStockStatus,
} from '../services/monitoringService'

import '../styles/receivings.css'
import '../styles/stock-monitoring.css'


// =============================================
// HELPERS
// =============================================

function formatNumber(number) {
  return Number(number).toLocaleString('id-ID')
}

function getStatusClass(status) {
  switch (status) {
    case 'Aman':
      return 'monitoring-safe'

    case 'Menipis':
      return 'monitoring-low'

    case 'Habis':
      return 'monitoring-empty'

    default:
      return ''
  }
}


// =============================================
// COMPONENT
// =============================================

export default function StockMonitoring() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')


  // =============================================
  // LOAD DATA
  // =============================================

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [productData, categoryData] =
        await Promise.all([
          getStockMonitoring(),
          getMonitoringCategories(),
        ])

      setProducts(productData)
      setCategories(categoryData)

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal memuat data monitoring stok.'
      )

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])


  // =============================================
  // STOCK STATUS
  // =============================================

  const productsWithStatus = products.map(
    (product) => ({
      ...product,
      status: getStockStatus(
        product.stok,
        product.stok_minimum
      ),
    })
  )


  // =============================================
  // SUMMARY CALCULATIONS
  // =============================================

  const totalProducts = productsWithStatus.length

  const totalSafe = productsWithStatus.filter(
    (product) => product.status === 'Aman'
  ).length

  const totalLow = productsWithStatus.filter(
    (product) => product.status === 'Menipis'
  ).length

  const totalEmpty = productsWithStatus.filter(
    (product) => product.status === 'Habis'
  ).length


  // =============================================
  // SEARCH AND FILTER
  // =============================================

  const filteredProducts = productsWithStatus.filter(
    (product) => {
      const keyword = search.trim().toLowerCase()

      const productName = (
        product.nama_produk || ''
      ).toLowerCase()

      const sku = (
        product.sku || ''
      ).toLowerCase()

      const matchesSearch =
        productName.includes(keyword) ||
        sku.includes(keyword)

      const matchesCategory =
        !categoryFilter ||
        String(product.id_kategori) === categoryFilter

      const matchesStatus =
        !statusFilter ||
        product.status === statusFilter

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      )
    }
  )


  // =============================================
  // SUMMARY CARDS
  // =============================================

  const summaryCards = [
    {
      label: 'Total Produk',
      value: totalProducts,
      description: 'Produk terdaftar',
      icon: Package,
      color: 'blue',
    },
    {
      label: 'Stok Aman',
      value: totalSafe,
      description: 'Persediaan mencukupi',
      icon: PackageCheck,
      color: 'green',
    },
    {
      label: 'Stok Menipis',
      value: totalLow,
      description: 'Produk perlu perhatian',
      icon: TriangleAlert,
      color: 'orange',
    },
    {
      label: 'Stok Habis',
      value: totalEmpty,
      description: 'Persediaan kosong',
      icon: PackageX,
      color: 'red',
    },
  ]


  // =============================================
  // PAGE
  // =============================================

  return (
    <div className="receivings-page monitoring-page">

      {/* PAGE HEADER */}

      <div className="receivings-header">

        <div>
          <h1>Monitoring Stok</h1>

          <p>
            Pantau jumlah dan kondisi persediaan
            produk secara aktual.
          </p>
        </div>

      </div>


      {/* SUMMARY CARDS */}

      <div className="receivings-summary monitoring-summary">

        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              className="receiving-stat-card"
              key={card.label}
            >

              <div
                className={
                  `receiving-stat-icon ${card.color}`
                }
              >
                <Icon size={24} />
              </div>

              <div>
                <p>{card.label}</p>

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


      {/* MAIN TABLE CARD */}

      <div className="receivings-table-card">

        {/* TOOLBAR */}

        <div className="receivings-toolbar monitoring-toolbar">

          {/* SEARCH */}

          <div className="receivings-search">

            <Search size={18} />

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


          {/* CATEGORY FILTER */}

          <select
            className="receivings-filter"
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
                key={category.id_kategori}
                value={category.id_kategori}
              >
                {category.nama_kategori}
              </option>

            ))}

          </select>


          {/* STATUS FILTER */}

          <select
            className="receivings-filter"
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


          {/* REFRESH BUTTON */}

          <button
            type="button"
            className="product-refresh"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>


        {/* TABLE */}

        <div className="receivings-table-wrapper">

          <table className="receivings-table monitoring-table">

            <thead>
              <tr>
                <th>No.</th>
                <th>SKU</th>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Stok Saat Ini</th>
                <th>Stok Minimum</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan={7}
                    className="receivings-empty"
                  >
                    Memuat data persediaan...
                  </td>
                </tr>

              ) : error ? (

                <tr>
                  <td
                    colSpan={7}
                    className="receivings-empty"
                  >
                    Data gagal dimuat.
                  </td>
                </tr>

              ) : filteredProducts.length === 0 ? (

                <tr>
                  <td
                    colSpan={7}
                    className="receivings-empty"
                  >
                    {search || categoryFilter || statusFilter
                      ? 'Produk tidak ditemukan.'
                      : 'Belum ada data produk.'}
                  </td>
                </tr>

              ) : (

                filteredProducts.map((product, index) => (

                  <tr key={product.id_produk}>

                    {/* NOMOR */}

                    <td>{index + 1}</td>


                    {/* SKU */}

                    <td>
                      <span className="monitoring-sku">
                        {product.sku}
                      </span>
                    </td>


                    {/* NAMA PRODUK */}

                    <td>
                      <strong className="monitoring-product-name">
                        {product.nama_produk}
                      </strong>
                    </td>


                    {/* KATEGORI */}

                    <td>
                      {product.kategori?.nama_kategori || '—'}
                    </td>


                    {/* STOK SAAT INI */}

                    <td>

                      <div className="monitoring-stock-info">

                        <strong
                          className={
                            getStatusClass(product.status)
                          }
                        >
                          {formatNumber(product.stok)}
                        </strong>

                        <span>
                          {product.satuan?.nama_satuan || '—'}
                        </span>

                      </div>

                    </td>


                    {/* STOK MINIMUM */}

                    <td>

                      <div className="monitoring-stock-info">

                        <strong>
                          {formatNumber(product.stok_minimum)}
                        </strong>

                        <span>
                          {product.satuan?.nama_satuan || '—'}
                        </span>

                      </div>

                    </td>


                    {/* STATUS */}

                    <td>

                      <span
                        className={
                          `monitoring-status ${
                            getStatusClass(product.status)
                          }`
                        }
                      >
                        {product.status}
                      </span>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>


        {/* TABLE FOOTER */}

        <div className="receivings-table-footer">

          Menampilkan {filteredProducts.length} dari{' '}
          {products.length} produk

        </div>

      </div>

    </div>
  )
}
