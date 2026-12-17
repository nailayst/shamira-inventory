
import { useEffect, useState } from 'react'

import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  PackageMinus,
  ClipboardList,
} from 'lucide-react'

import {
  getOutgoings,
} from '../services/outgoingService'

import OutgoingModal from '../components/OutgoingModal'
import OutgoingDetailModal from '../components/OutgoingDetailModal'

import '../styles/receivings.css'

export default function Outgoings() {
  const [outgoings, setOutgoings] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const [showModal, setShowModal] = useState(false)

  const [selectedOutgoing, setSelectedOutgoing] =
    useState(null)

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const data = await getOutgoings()

      setOutgoings(data)

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal memuat data barang keluar.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function formatDate(date) {
    if (!date) return '—'

    return new Date(date).toLocaleDateString(
      'id-ID',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      }
    )
  }

  function getDateKey(date) {
    if (!date) return ''

    const parts = new Intl.DateTimeFormat(
      'en-CA',
      {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: 'Asia/Jakarta',
      }
    ).formatToParts(new Date(date))

    const year = parts.find(
      (part) => part.type === 'year'
    ).value

    const month = parts.find(
      (part) => part.type === 'month'
    ).value

    const day = parts.find(
      (part) => part.type === 'day'
    ).value

    return `${year}-${month}-${day}`
  }

  function formatNumber(number) {
    return Number(number).toLocaleString('id-ID')
  }

  function handleOpenModal() {
    setSuccess('')
    setShowModal(true)
  }

  function handleOpenDetail(outgoing) {
    setSelectedOutgoing(outgoing)
  }

  function handleCloseDetail() {
    setSelectedOutgoing(null)
  }

  async function handleOutgoingSuccess(reference) {
    setShowModal(false)

    setSuccess(
      `Barang keluar ${reference} berhasil disimpan. Stok produk telah diperbarui.`
    )

    await loadData()
  }

  const totalOutgoings = outgoings.length

  const totalQuantity = outgoings.reduce(
    (total, outgoing) =>
      total + Number(outgoing.total_jumlah),
    0
  )

  const filteredOutgoings = outgoings.filter(
    (outgoing) => {
      const keyword = search.trim().toLowerCase()

      const reference = (
        outgoing.referensi || ''
      ).toLowerCase()

      const productMatch = (
        outgoing.details || []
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
        getDateKey(outgoing.tanggal_mutasi) ===
          dateFilter

      return matchesSearch && matchesDate
    }
  )

  return (
    <div className="receivings-page">

      {/* PAGE HEADER */}

      <div className="receivings-header">

        <div>

          <h1>Barang Keluar</h1>

          <p>
            Kelola dan catat barang keluar melalui
            simulasi integrasi POS.
          </p>

        </div>

        <button
          type="button"
          className="product-primary"
          onClick={handleOpenModal}
          disabled={loading}
        >
          <Plus size={18} />
          Tambah Barang Keluar
        </button>

      </div>

      {/* SUMMARY CARDS */}

      <div className="receivings-summary">

        <div className="receiving-stat-card">

          <div className="receiving-stat-icon blue">
            <ClipboardList size={24} />
          </div>

          <div>

            <p>Total Transaksi</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalOutgoings)}
            </h2>

            <span>Transaksi barang keluar</span>

          </div>

        </div>

        <div className="receiving-stat-card">

          <div className="receiving-stat-icon orange">
            <PackageMinus size={24} />
          </div>

          <div>

            <p>Total Barang Keluar</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalQuantity)}
            </h2>

            <span>Jumlah barang keluar</span>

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
              aria-label="Cari barang keluar"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <input
            type="date"
            className="receivings-filter"
            value={dateFilter}
            onChange={(event) =>
              setDateFilter(event.target.value)
            }
            aria-label="Filter tanggal barang keluar"
            title="Filter tanggal barang keluar"
          />

          {dateFilter && (
            <button
              type="button"
              className="product-refresh"
              onClick={() => setDateFilter('')}
            >
              Reset Tanggal
            </button>
          )}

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
                <th>Referensi POS</th>
                <th>Tanggal</th>
                <th>Jenis Produk</th>
                <th>Total Jumlah</th>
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
                    Memuat data barang keluar...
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

              ) : filteredOutgoings.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="receivings-empty"
                  >
                    {search || dateFilter
                      ? 'Data barang keluar tidak ditemukan.'
                      : 'Belum ada transaksi barang keluar.'}
                  </td>
                </tr>

              ) : (
                filteredOutgoings.map(
                  (outgoing, index) => (

                    <tr key={outgoing.referensi}>

                      <td>{index + 1}</td>

                      <td>
                        <strong>
                          {outgoing.referensi}
                        </strong>
                      </td>

                      <td>
                        {formatDate(
                          outgoing.tanggal_mutasi
                        )}
                      </td>

                      <td>
                        {formatNumber(
                          outgoing.total_produk
                        )}
                      </td>

                      <td>
                        {formatNumber(
                          outgoing.total_jumlah
                        )}
                      </td>

                      <td>

                        <button
                          type="button"
                          className="product-edit"
                          onClick={() =>
                            handleOpenDetail(outgoing)
                          }
                        >
                          <Eye size={15} />
                          Detail
                        </button>

                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

        {/* TABLE FOOTER */}

        <div className="receivings-table-footer">

          Menampilkan {filteredOutgoings.length} dari{' '}
          {outgoings.length} transaksi barang keluar

        </div>

      </div>

      {/* ADD OUTGOING MODAL */}

      {showModal && (
        <OutgoingModal
          onClose={() => setShowModal(false)}
          onSuccess={handleOutgoingSuccess}
        />
      )}

      {/* DETAIL OUTGOING MODAL */}

      {selectedOutgoing && (
        <OutgoingDetailModal
          outgoing={selectedOutgoing}
          onClose={handleCloseDetail}
        />
      )}

    </div>
  )
}
