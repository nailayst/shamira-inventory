
import { useEffect, useState } from 'react'

import {
  Search,
  RefreshCw,
  Eye,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  ClipboardCheck,
} from 'lucide-react'

import {
  getRestockRequests,
} from '../services/restockService'

import RestockDetailModal from '../components/RestockDetailModal'
import RestockDecisionModal from '../components/RestockDecisionModal'

import '../styles/restocks.css'


// =============================================
// COMPONENT
// =============================================

export default function RestockApprovals() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const [selectedRequest, setSelectedRequest] =
    useState(null)

  const [decisionRequest, setDecisionRequest] =
    useState(null)


  // =============================================
  // LOAD DATA
  // =============================================

  async function loadData() {
    try {
      setLoading(true)
      setError('')

      const data = await getRestockRequests()

      setRequests(data)

    } catch (err) {
      setError(
        err.message ||
        'Gagal memuat pengajuan restock.'
      )

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])


  // =============================================
  // FORMAT DATA
  // =============================================

  function formatReference(id) {
    return `RS-${String(id).padStart(3, '0')}`
  }

  function formatDate(date) {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`)
      .toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
  }

  function formatNumber(value) {
    return Number(value || 0)
      .toLocaleString('id-ID')
  }

  function getProductCount(request) {
    return request.detail_restock?.length || 0
  }

  function getStatusClass(status) {
    switch (status) {
      case 'Menunggu':
        return 'pending'

      case 'Disetujui':
        return 'approved'

      case 'Ditolak':
        return 'rejected'

      default:
        return ''
    }
  }


  // =============================================
  // SUMMARY
  // =============================================

  const totalRequests = requests.length

  const pendingRequests = requests.filter(
    (item) => item.status_pengajuan === 'Menunggu'
  ).length

  const approvedRequests = requests.filter(
    (item) => item.status_pengajuan === 'Disetujui'
  ).length

  const rejectedRequests = requests.filter(
    (item) => item.status_pengajuan === 'Ditolak'
  ).length

  const summaryCards = [
    {
      title: 'Total Pengajuan',
      value: totalRequests,
      description: 'Seluruh pengajuan',
      icon: ClipboardList,
      color: 'blue',
    },
    {
      title: 'Menunggu',
      value: pendingRequests,
      description: 'Perlu diproses',
      icon: Clock,
      color: 'orange',
    },
    {
      title: 'Disetujui',
      value: approvedRequests,
      description: 'Pengajuan diterima',
      icon: CheckCircle,
      color: 'green',
    },
    {
      title: 'Ditolak',
      value: rejectedRequests,
      description: 'Pengajuan ditolak',
      icon: XCircle,
      color: 'red',
    },
  ]


  // =============================================
  // SEARCH AND FILTER
  // =============================================

  const filteredRequests = requests.filter((request) => {
    const keyword = search.trim().toLowerCase()

    const reference = formatReference(
      request.id_pengajuan
    ).toLowerCase()

    const matchesProduct = (
      request.detail_restock || []
    ).some((detail) => {
      const name = (
        detail.produk?.nama_produk || ''
      ).toLowerCase()

      const sku = (
        detail.produk?.sku || ''
      ).toLowerCase()

      return (
        name.includes(keyword) ||
        sku.includes(keyword)
      )
    })

    const matchesSearch =
      !keyword ||
      reference.includes(keyword) ||
      matchesProduct

    const matchesStatus =
      !statusFilter ||
      request.status_pengajuan === statusFilter

    const matchesDate =
      !dateFilter ||
      request.tanggal_pengajuan === dateFilter

    return (
      matchesSearch &&
      matchesStatus &&
      matchesDate
    )
  })


  // =============================================
  // HANDLE SUCCESS
  // =============================================

  async function handleDecisionSuccess(id, status) {
    setDecisionRequest(null)

    setSuccess(
      `Pengajuan Restock ${formatReference(id)} berhasil ${status.toLowerCase()}.`
    )

    setSearch('')
    setStatusFilter('')
    setDateFilter('')

    await loadData()
  }


  // =============================================
  // PAGE
  // =============================================

  return (
    <div className="restocks-page">

      {/* PAGE HEADER */}

      <div className="restocks-header">

        <div>
          <h1>Persetujuan Restock</h1>

          <p>
            Kelola persetujuan pengajuan kebutuhan
            persediaan produk.
          </p>
        </div>

      </div>


      {/* SUMMARY CARDS */}

      <div className="restocks-summary">

        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              className="restock-stat-card"
              key={card.title}
            >

              <div
                className={`restock-stat-icon ${card.color}`}
              >
                <Icon size={25} />
              </div>

              <div className="restock-stat-content">

                <p>{card.title}</p>

                <h2>
                  {loading
                    ? '—'
                    : formatNumber(card.value)}
                </h2>

                <span>{card.description}</span>

              </div>

            </div>
          )
        })}

      </div>


      {/* NOTIFICATIONS */}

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


      {/* TABLE CARD */}

      <div className="restocks-table-card">

        {/* TOOLBAR */}

        <div className="restocks-toolbar">

          <div className="restocks-search">

            <Search size={19} />

            <input
              type="text"
              placeholder="Cari referensi, produk..."
              aria-label="Cari pengajuan restock"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <select
            className="restocks-filter"
            aria-label="Filter status pengajuan"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >

            <option value="">Semua Status</option>

            <option value="Menunggu">
              Menunggu
            </option>

            <option value="Disetujui">
              Disetujui
            </option>

            <option value="Ditolak">
              Ditolak
            </option>

          </select>

          <input
            type="date"
            className="restocks-filter"
            aria-label="Filter tanggal pengajuan"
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
            disabled={loading}
            onClick={() => {
              setSuccess('')
              loadData()
            }}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>


        {/* TABLE */}

        <div className="restocks-table-wrapper">

          <table className="restocks-table">

            <thead>

              <tr>
                <th>No.</th>
                <th>Referensi</th>
                <th>Tanggal</th>
                <th>Jumlah Produk</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan={6}
                    className="restocks-empty"
                  >
                    Memuat data pengajuan restock...
                  </td>
                </tr>

              ) : error ? (

                <tr>
                  <td
                    colSpan={6}
                    className="restocks-empty"
                  >
                    Data gagal dimuat. Silakan refresh.
                  </td>
                </tr>

              ) : filteredRequests.length === 0 ? (

                <tr>
                  <td
                    colSpan={6}
                    className="restocks-empty"
                  >
                    {requests.length === 0
                      ? 'Belum ada pengajuan restock.'
                      : 'Pengajuan tidak ditemukan.'}
                  </td>
                </tr>

              ) : (

                filteredRequests.map((request, index) => (

                  <tr key={request.id_pengajuan}>

                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {formatReference(
                          request.id_pengajuan
                        )}
                      </strong>
                    </td>

                    <td>
                      {formatDate(
                        request.tanggal_pengajuan
                      )}
                    </td>

                    <td>
                      {formatNumber(
                        getProductCount(request)
                      )} Produk
                    </td>

                    <td>
                      <span
                        className={`restock-status ${getStatusClass(
                          request.status_pengajuan
                        )}`}
                      >
                        {request.status_pengajuan}
                      </span>
                    </td>


                    {/* ACTIONS */}

                    <td>

                      <div className="restock-approval-actions">

                        <button
                          type="button"
                          className="product-edit"
                          onClick={() =>
                            setSelectedRequest(request)
                          }
                        >
                          <Eye size={16} />
                          Detail
                        </button>

                        {request.status_pengajuan ===
                          'Menunggu' && (

                          <button
                            type="button"
                            className="restock-process-button"
                            onClick={() => {
                              setSuccess('')
                              setDecisionRequest(request)
                            }}
                          >
                            <ClipboardCheck size={16} />
                            Proses
                          </button>

                        )}

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>


        {/* TABLE FOOTER */}

        <div className="restocks-table-footer">

          Menampilkan {filteredRequests.length} dari{' '}
          {requests.length} pengajuan restock

        </div>

      </div>


      {/* DETAIL MODAL */}

      {selectedRequest && (

        <RestockDetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
        />

      )}


      {/* DECISION MODAL */}

      {decisionRequest && (

        <RestockDecisionModal
          request={decisionRequest}
          onClose={() => setDecisionRequest(null)}
          onSuccess={handleDecisionSuccess}
        />

      )}

    </div>
  )
}
