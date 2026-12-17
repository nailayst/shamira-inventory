
import { useEffect, useState } from 'react'

import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  PackageCheck,
  ClipboardList,
} from 'lucide-react'

import {
  getReceivings,
  getReceivingSuppliers,
} from '../services/receivingService'

import ReceivingModal from '../components/ReceivingModal'
import ReceivingDetailModal from '../components/ReceivingDetailModal'

import '../styles/receivings.css'

export default function Receivings() {
  const [receivings, setReceivings] = useState([])
  const [suppliers, setSuppliers] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [supplierFilter, setSupplierFilter] = useState('')

  const [showModal, setShowModal] = useState(false)

  const [selectedReceiving, setSelectedReceiving] =
    useState(null)

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [receivingData, supplierData] =
        await Promise.all([
          getReceivings(),
          getReceivingSuppliers(),
        ])

      setReceivings(receivingData)
      setSuppliers(supplierData)

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal memuat data penerimaan.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function formatReference(id) {
    return `PN-${String(id).padStart(3, '0')}`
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

  function getTotalQuantity(receiving) {
    return (receiving.detail_penerimaan || [])
      .reduce(
        (total, item) => total + Number(item.jumlah),
        0
      )
  }

  function handleOpenModal() {
    setSuccess('')
    setShowModal(true)
  }

  function handleOpenDetail(receiving) {
    setSelectedReceiving(receiving)
  }

  function handleCloseDetail() {
    setSelectedReceiving(null)
  }

  async function handleReceivingSuccess(id) {
    setShowModal(false)

    setSuccess(
      `Penerimaan ${formatReference(id)} berhasil disimpan. Stok produk telah diperbarui.`
    )

    await loadData()
  }

  const totalReceivings = receivings.length

  const totalQuantity = receivings.reduce(
    (total, receiving) =>
      total + getTotalQuantity(receiving),
    0
  )

  const filteredReceivings = receivings.filter(
    (receiving) => {
      const keyword = search.trim().toLowerCase()

      const reference = formatReference(
        receiving.id_penerimaan
      ).toLowerCase()

      const supplierName = (
        receiving.supplier?.nama_supplier || ''
      ).toLowerCase()

      const productMatch = (
        receiving.detail_penerimaan || []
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
        supplierName.includes(keyword) ||
        productMatch

      const matchesSupplier =
        !supplierFilter ||
        String(receiving.id_supplier) === supplierFilter

      return matchesSearch && matchesSupplier
    }
  )

  return (
    <div className="receivings-page">

      {/* PAGE HEADER */}

      <div className="receivings-header">
        <div>
          <h1>Penerimaan Barang</h1>

          <p>
            Kelola dan catat penerimaan barang
            dari supplier.
          </p>
        </div>

        <button
          type="button"
          className="product-primary"
          onClick={handleOpenModal}
          disabled={loading}
        >
          <Plus size={18} />
          Tambah Penerimaan
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="receivings-summary">

        <div className="receiving-stat-card">
          <div className="receiving-stat-icon blue">
            <ClipboardList size={24} />
          </div>

          <div>
            <p>Total Penerimaan</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalReceivings)}
            </h2>

            <span>Transaksi penerimaan</span>
          </div>
        </div>

        <div className="receiving-stat-card">
          <div className="receiving-stat-icon green">
            <PackageCheck size={24} />
          </div>

          <div>
            <p>Total Barang Masuk</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalQuantity)}
            </h2>

            <span>Jumlah barang diterima</span>
          </div>
        </div>

      </div>

      {/* MESSAGES */}

      {error && (
        <div className="products-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="products-success" role="status">
          {success}
        </div>
      )}

      {/* MAIN TABLE CARD */}

      <div className="receivings-table-card">

        <div className="receivings-toolbar">

          <div className="receivings-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Cari referensi, supplier, produk..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <select
            className="receivings-filter"
            value={supplierFilter}
            onChange={(event) =>
              setSupplierFilter(event.target.value)
            }
          >
            <option value="">
              Semua Supplier
            </option>

            {suppliers.map((supplier) => (
              <option
                key={supplier.id_supplier}
                value={supplier.id_supplier}
              >
                {supplier.nama_supplier}
              </option>
            ))}
          </select>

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

        <div className="receivings-table-wrapper">

          <table className="receivings-table">

            <thead>
              <tr>
                <th>No.</th>
                <th>Referensi</th>
                <th>Tanggal</th>
                <th>Supplier</th>
                <th>Jenis Produk</th>
                <th>Total Jumlah</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan={7} className="receivings-empty">
                    Memuat data penerimaan...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="receivings-empty">
                    Data gagal dimuat.
                  </td>
                </tr>
              ) : filteredReceivings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="receivings-empty">
                    {search || supplierFilter
                      ? 'Data penerimaan tidak ditemukan.'
                      : 'Belum ada transaksi penerimaan barang.'}
                  </td>
                </tr>
              ) : (
                filteredReceivings.map((receiving, index) => (
                  <tr key={receiving.id_penerimaan}>

                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {formatReference(
                          receiving.id_penerimaan
                        )}
                      </strong>
                    </td>

                    <td>
                      {formatDate(
                        receiving.tanggal_penerimaan
                      )}
                    </td>

                    <td>
                      {receiving.supplier?.nama_supplier || '—'}
                    </td>

                    <td>
                      {receiving.detail_penerimaan?.length || 0}
                    </td>

                    <td>
                      {formatNumber(
                        getTotalQuantity(receiving)
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="product-edit"
                        onClick={() =>
                          handleOpenDetail(receiving)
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

        <div className="receivings-table-footer">
          Menampilkan {filteredReceivings.length} dari{' '}
          {receivings.length} transaksi penerimaan
        </div>

      </div>

      {/* ADD RECEIVING MODAL */}

      {showModal && (
        <ReceivingModal
          onClose={() => setShowModal(false)}
          onSuccess={handleReceivingSuccess}
        />
      )}

      {/* DETAIL RECEIVING MODAL */}

      {selectedReceiving && (
        <ReceivingDetailModal
          receiving={selectedReceiving}
          onClose={handleCloseDetail}
        />
      )}

    </div>
  )
}
