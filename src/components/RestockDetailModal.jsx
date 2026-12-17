
import { useEffect } from 'react'

import {
  X,
  Clock,
  CheckCircle,
  XCircle,
  Info,
} from 'lucide-react'


// =============================================
// HELPERS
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
  if (value === null || value === undefined) {
    return '-'
  }

  return Number(value).toLocaleString('id-ID')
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

function getDecisionInformation(status) {
  switch (status) {
    case 'Disetujui':
      return {
        icon: CheckCircle,
        title: 'Pengajuan Disetujui',
        description:
          'Owner telah menyetujui pengajuan restock.',
        color: 'approved',
      }

    case 'Ditolak':
      return {
        icon: XCircle,
        title: 'Pengajuan Ditolak',
        description:
          'Owner telah menolak pengajuan restock.',
        color: 'rejected',
      }

    case 'Menunggu':
      return {
        icon: Clock,
        title: 'Menunggu Keputusan',
        description:
          'Pengajuan belum diproses oleh Owner.',
        color: 'pending',
      }

    default:
      return {
        icon: Info,
        title: 'Status Tidak Diketahui',
        description:
          'Informasi keputusan belum tersedia.',
        color: '',
      }
  }
}


// =============================================
// COMPONENT
// =============================================

export default function RestockDetailModal({
  request,
  onClose,
}) {

  // =============================================
  // ESCAPE KEY
  // =============================================

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    )

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }
  }, [onClose])


  if (!request) return null


  // =============================================
  // PREPARE DATA
  // =============================================

  const details = request.detail_restock || []

  const decision = getDecisionInformation(
    request.status_pengajuan
  )

  const DecisionIcon = decision.icon


  // =============================================
  // MODAL
  // =============================================

  return (
    <div
      className="product-modal-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >

      <div
        className="product-modal restock-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="restock-detail-title"
      >

        {/* MODAL HEADER */}

        <div className="product-modal-header">

          <div>
            <h2 id="restock-detail-title">
              Detail Pengajuan Restock
            </h2>

            <p>
              Informasi lengkap pengajuan persediaan.
            </p>
          </div>

          <button
            type="button"
            className="product-modal-close"
            aria-label="Tutup modal"
            onClick={onClose}
          >
            <X size={22} />
          </button>

        </div>


        {/* MODAL BODY */}

        <div className="product-modal-body restock-detail-modal-body">

          {/* REQUEST INFORMATION */}

          <div className="restock-detail-overview">

            <div className="restock-overview-item">

              <span>Referensi Pengajuan</span>

              <strong>
                {formatReference(
                  request.id_pengajuan
                )}
              </strong>

            </div>

            <div className="restock-overview-item">

              <span>Tanggal Pengajuan</span>

              <strong>
                {formatDate(
                  request.tanggal_pengajuan
                )}
              </strong>

            </div>

            <div className="restock-overview-item">

              <span>Jumlah Jenis Produk</span>

              <strong>
                {formatNumber(details.length)} Produk
              </strong>

            </div>

            <div className="restock-overview-item">

              <span>Status Pengajuan</span>

              <div>
                <span
                  className={
                    `restock-status ${getStatusClass(
                      request.status_pengajuan
                    )}`
                  }
                >
                  {request.status_pengajuan}
                </span>
              </div>

            </div>

          </div>


          {/* PRODUCT DETAILS */}

          <div className="restock-detail-section">

            <div className="restock-detail-header">

              <div>
                <h3>Detail Produk</h3>

                <p>
                  Daftar produk yang diajukan
                  untuk restock.
                </p>
              </div>

            </div>


            {/* DETAIL TABLE */}

            <div className="restock-detail-table-wrapper">

              <table className="restock-detail-table">

                <thead>
                  <tr>
                    <th>No.</th>
                    <th>SKU</th>
                    <th>Nama Produk</th>
                    <th>Stok Aktual</th>
                    <th>Stok Minimum</th>
                    <th>Jumlah Diajukan</th>
                  </tr>
                </thead>

                <tbody>

                  {details.length === 0 ? (

                    <tr>
                      <td
                        colSpan={6}
                        className="restocks-empty"
                      >
                        Tidak ada detail produk.
                      </td>
                    </tr>

                  ) : (

                    details.map((detail, index) => {
                      const product = detail.produk

                      return (
                        <tr key={detail.id_detail_restock}>

                          <td>{index + 1}</td>

                          <td>
                            {product?.sku || '-'}
                          </td>

                          <td>
                            <strong>
                              {product?.nama_produk ||
                                'Produk tidak tersedia'}
                            </strong>
                          </td>

                          <td>
                            <span
                              className={
                                product?.stok === 0
                                  ? 'restock-stock-status empty'
                                  : ''
                              }
                            >
                              {formatNumber(product?.stok)}
                            </span>
                          </td>

                          <td>
                            {formatNumber(
                              product?.stok_minimum
                            )}
                          </td>

                          <td>
                            <strong>
                              {formatNumber(
                                detail.jumlah_pengajuan
                              )}{' '}
                              {product?.satuan?.nama_satuan || ''}
                            </strong>
                          </td>

                        </tr>
                      )
                    })

                  )}

                </tbody>

              </table>

            </div>


            {/* STOCK INFORMATION */}

            <div className="restock-detail-note">

              <Info size={16} />

              <span>
                Stok aktual dan stok minimum
                mengikuti data persediaan terkini,
                bukan kondisi saat pengajuan dibuat.
              </span>

            </div>

          </div>


          {/* OWNER DECISION */}

          <div className="restock-decision-section">

            <h3>Informasi Keputusan Owner</h3>

            <div
              className={
                `restock-decision-card ${decision.color}`
              }
            >

              <DecisionIcon size={24} />

              <div>
                <h4>{decision.title}</h4>

                <p>{decision.description}</p>
              </div>

            </div>


            {/* DECISION NOTES */}

            {(
              request.status_pengajuan === 'Disetujui' ||
              request.status_pengajuan === 'Ditolak'
            ) && (

              <div className="restock-decision-note">

                <span>Catatan Keputusan</span>

                <p>
                  {request.catatan_keputusan?.trim() ||
                    'Tidak ada catatan tambahan.'}
                </p>

              </div>

            )}

          </div>


          {/* INFORMATION */}

          <div className="restock-info">

            <Info size={20} />

            <p>
              Pengajuan maupun persetujuan restock
              tidak langsung menambah stok produk.
              Penambahan stok dilakukan melalui
              modul Penerimaan Barang.
            </p>

          </div>

        </div>


        {/* MODAL FOOTER */}

        <div className="product-modal-footer">

          <button
            type="button"
            className="product-primary"
            onClick={onClose}
          >
            Tutup
          </button>

        </div>

      </div>

    </div>
  )
}
