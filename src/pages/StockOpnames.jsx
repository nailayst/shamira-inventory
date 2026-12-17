
import { useEffect, useState } from 'react'

import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  ClipboardList,
  PackageCheck,
  ArrowLeftRight,
} from 'lucide-react'

import {
  getStockOpnames,
} from '../services/stockOpnameService'

import StockOpnameModal from '../components/StockOpnameModal'
import StockOpnameDetailModal from '../components/StockOpnameDetailModal'

import '../styles/receivings.css'
import '../styles/stock-opnames.css'

export default function StockOpnames() {
  const [stockOpnames, setStockOpnames] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [selectedOpname, setSelectedOpname] = useState(null)


  // =============================================
  // LOAD DATA
  // =============================================

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const data = await getStockOpnames()

      setStockOpnames(data)

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal memuat data stok opname.'
      )

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])


  // =============================================
  // FORMATTING
  // =============================================

  function formatReference(id) {
    return `SO-${String(id).padStart(3, '0')}`
  }

  function formatDate(date) {
    return new Date(`${date}T00:00:00`)
      .toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
  }

  function formatNumber(number) {
    return Number(number).toLocaleString('id-ID')
  }


  // =============================================
  // MODAL HANDLERS
  // =============================================

  function handleOpenModal() {
    setSuccess('')
    setShowModal(true)
  }

  async function handleOpnameSuccess(id) {
    setShowModal(false)

    setSuccess(
      `Stok Opname ${formatReference(id)} berhasil disimpan. Stok produk telah disesuaikan berdasarkan hasil pemeriksaan.`
    )

    await loadData()
  }

  function handleOpenDetail(opname) {
    setSelectedOpname(opname)
  }

  function handleCloseDetail() {
    setSelectedOpname(null)
  }


  // =============================================
  // CALCULATIONS
  // =============================================

  function getProductCount(opname) {
    return (
      opname.detail_stok_opname || []
    ).length
  }

  function getAdjustmentCount(opname) {
    return (
      opname.detail_stok_opname || []
    ).filter(
      (item) => Number(item.selisih) !== 0
    ).length
  }

  const totalOpnames = stockOpnames.length

  const totalProducts = stockOpnames.reduce(
    (total, opname) =>
      total + getProductCount(opname),
    0
  )

  const totalAdjustments = stockOpnames.reduce(
    (total, opname) =>
      total + getAdjustmentCount(opname),
    0
  )


  // =============================================
  // SEARCH AND FILTER
  // =============================================

  const filteredOpnames = stockOpnames.filter(
    (opname) => {
      const keyword = search.trim().toLowerCase()

      const reference = formatReference(
        opname.id_opname
      ).toLowerCase()

      const productMatch = (
        opname.detail_stok_opname || []
      ).some((item) => {
        const productName = (
          item.produk?.nama_produk || ''
        ).toLowerCase()

        const sku = (
          item.produk?.sku || ''
        ).toLowerCase()

        return (
          productName.includes(keyword) ||
          sku.includes(keyword)
        )
      })

      const matchesSearch =
        reference.includes(keyword) ||
        productMatch

      const matchesDate =
        !dateFilter ||
        opname.tanggal_opname === dateFilter

      return matchesSearch && matchesDate
    }
  )


  // =============================================
  // PAGE
  // =============================================

  return (
    <div className="receivings-page">

      {/* PAGE HEADER */}

      <div className="receivings-header">

        <div>
          <h1>Stok Opname</h1>

          <p>
            Lakukan pemeriksaan dan penyesuaian
            stok fisik produk.
          </p>
        </div>

        <button
          type="button"
          className="product-primary"
          onClick={handleOpenModal}
          disabled={loading}
        >
          <Plus size={18} />
          Tambah Stok Opname
        </button>

      </div>


      {/* SUMMARY CARDS */}

      <div className="receivings-summary opname-summary">

        <div className="receiving-stat-card">

          <div className="receiving-stat-icon blue">
            <ClipboardList size={24} />
          </div>

          <div>
            <p>Total Stok Opname</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalOpnames)}
            </h2>

            <span>Transaksi pemeriksaan</span>
          </div>

        </div>


        <div className="receiving-stat-card">

          <div className="receiving-stat-icon green">
            <PackageCheck size={24} />
          </div>

          <div>
            <p>Produk Diperiksa</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalProducts)}
            </h2>

            <span>Item pemeriksaan</span>
          </div>

        </div>


        <div className="receiving-stat-card">

          <div className="receiving-stat-icon orange">
            <ArrowLeftRight size={24} />
          </div>

          <div>
            <p>Produk Disesuaikan</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalAdjustments)}
            </h2>

            <span>Item dengan selisih</span>
          </div>

        </div>

      </div>


      {/* MESSAGES */}

      {error && (
        <div
          className="products-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          className="products-success"
          role="status"
        >
          {success}
        </div>
      )}


      {/* MAIN TABLE CARD */}

      <div className="receivings-table-card">

        {/* TOOLBAR */}

        <div className="receivings-toolbar">

          <div className="receivings-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Cari referensi, produk..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <input
            type="date"
            className="receivings-filter"
            aria-label="Filter tanggal stok opname"
            value={dateFilter}
            onChange={(event) =>
              setDateFilter(event.target.value)
            }
          />

          <button
            type="button"
            className="product-refresh"
            onClick={() => setDateFilter('')}
          >
            Reset Tanggal
          </button>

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

          <table className="receivings-table">

            <thead>
              <tr>
                <th>No.</th>
                <th>Referensi</th>
                <th>Tanggal</th>
                <th>Produk Diperiksa</th>
                <th>Penyesuaian</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan={6}
                    className="receivings-empty"
                  >
                    Memuat data stok opname...
                  </td>
                </tr>

              ) : error ? (

                <tr>
                  <td
                    colSpan={6}
                    className="receivings-empty"
                  >
                    Data gagal dimuat.
                  </td>
                </tr>

              ) : filteredOpnames.length === 0 ? (

                <tr>
                  <td
                    colSpan={6}
                    className="receivings-empty"
                  >
                    {search || dateFilter
                      ? 'Data stok opname tidak ditemukan.'
                      : 'Belum ada transaksi stok opname.'}
                  </td>
                </tr>

              ) : (

                filteredOpnames.map((opname, index) => (

                  <tr key={opname.id_opname}>

                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {formatReference(
                          opname.id_opname
                        )}
                      </strong>
                    </td>

                    <td>
                      {formatDate(
                        opname.tanggal_opname
                      )}
                    </td>

                    <td>
                      {formatNumber(
                        getProductCount(opname)
                      )}
                    </td>

                    <td>
                      <span
                        className={
                          getAdjustmentCount(opname) > 0
                            ? 'opname-adjustment'
                            : 'opname-no-adjustment'
                        }
                      >
                        {getAdjustmentCount(opname) > 0
                          ? `${formatNumber(
                              getAdjustmentCount(opname)
                            )} produk`
                          : 'Tidak ada'}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="product-edit"
                        onClick={() =>
                          handleOpenDetail(opname)
                        }
                      >
                        <Eye size={15} />
                        Detail
                      </button>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>


        {/* TABLE FOOTER */}

        <div className="receivings-table-footer">
          Menampilkan {filteredOpnames.length} dari{' '}
          {stockOpnames.length} transaksi stok opname
        </div>

      </div>


      {/* ADD STOCK OPNAME MODAL */}

      {showModal && (
        <StockOpnameModal
          onClose={() => setShowModal(false)}
          onSuccess={handleOpnameSuccess}
        />
      )}


      {/* DETAIL STOCK OPNAME MODAL */}

      {selectedOpname && (
        <StockOpnameDetailModal
          opname={selectedOpname}
          onClose={handleCloseDetail}
        />
      )}

    </div>
  )
}
