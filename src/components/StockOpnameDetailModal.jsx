
import {
  X,
  Info,
} from 'lucide-react'

import '../styles/receiving-modal.css'


// =============================================
// HELPERS
// =============================================

function formatReference(id) {
  return `SO-${String(id).padStart(3, '0')}`
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`)
    .toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
}

function formatNumber(number) {
  return Number(number).toLocaleString('id-ID')
}

function formatDifference(number) {
  const value = Number(number)

  return value > 0
    ? `+${formatNumber(value)}`
    : formatNumber(value)
}

function getDifferenceClass(number) {
  const value = Number(number)

  if (value > 0) return 'opname-positive'
  if (value < 0) return 'opname-negative'

  return 'opname-neutral'
}


// =============================================
// COMPONENT
// =============================================

export default function StockOpnameDetailModal({
  opname,
  onClose,
}) {
  if (!opname) return null

  const details =
    opname.detail_stok_opname || []

  const adjustments = details.filter(
    (item) => Number(item.selisih) !== 0
  )

  const totalProducts = details.length

  const totalAdjustments = adjustments.length


  // =============================================
  // MODAL
  // =============================================

  return (
    <div
      className="product-modal-overlay"
      onClick={onClose}
    >

      <section
        className="product-modal receiving-modal opname-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="opname-detail-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onClose()
          }
        }}
      >

        {/* HEADER */}

        <div className="product-modal-header">

          <div>
            <h2 id="opname-detail-title">
              Detail Stok Opname
            </h2>

            <p>
              Informasi hasil pemeriksaan stok fisik produk.
            </p>
          </div>

          <button
            type="button"
            className="product-modal-close"
            onClick={onClose}
            aria-label="Tutup modal"
            autoFocus
          >
            <X size={22} />
          </button>

        </div>


        {/* BODY */}

        <div className="product-modal-body receiving-modal-body">

          {/* INFORMASI TRANSAKSI */}

          <div className="opname-detail-information">

            <div className="opname-information-item">

              <span>Referensi</span>

              <strong>
                {formatReference(opname.id_opname)}
              </strong>

            </div>


            <div className="opname-information-item">

              <span>Tanggal Stok Opname</span>

              <strong>
                {formatDate(opname.tanggal_opname)}
              </strong>

            </div>


            <div className="opname-information-item">

              <span>Produk Diperiksa</span>

              <strong>
                {formatNumber(totalProducts)} Produk
              </strong>

            </div>


            <div className="opname-information-item">

              <span>Produk Disesuaikan</span>

              <strong>
                {formatNumber(totalAdjustments)} Produk
              </strong>

            </div>

          </div>


          {/* DETAIL PEMERIKSAAN */}

          <div className="opname-detail-section">

            <h3>Detail Pemeriksaan</h3>

            <div className="opname-detail-table-wrapper">

              <table className="opname-detail-table">

                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Produk</th>
                    <th>Satuan</th>
                    <th>Stok Sistem</th>
                    <th>Stok Fisik</th>
                    <th>Selisih</th>
                  </tr>
                </thead>

                <tbody>

                  {details.length === 0 ? (

                    <tr>
                      <td
                        colSpan={6}
                        className="receivings-empty"
                      >
                        Tidak ada detail pemeriksaan.
                      </td>
                    </tr>

                  ) : (

                    details.map((item, index) => (

                      <tr key={item.id_detail_opname}>

                        <td>{index + 1}</td>

                        <td>

                          <div className="opname-product-info">

                            <strong>
                              {item.produk?.nama_produk || '—'}
                            </strong>

                            <span>
                              {item.produk?.sku || '—'}
                            </span>

                          </div>

                        </td>

                        <td>
                          {item.produk?.satuan?.nama_satuan || '—'}
                        </td>

                        <td>
                          {formatNumber(item.stok_sistem)}
                        </td>

                        <td>
                          {formatNumber(item.stok_fisik)}
                        </td>

                        <td>

                          <span
                            className={
                              getDifferenceClass(item.selisih)
                            }
                          >
                            {formatDifference(item.selisih)}
                          </span>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </div>


          {/* ALASAN PENYESUAIAN */}

          <div className="opname-detail-section">

            <h3>Alasan Penyesuaian</h3>

            {adjustments.length === 0 ? (

              <div className="opname-no-adjustment-message">
                Tidak terdapat selisih stok.
                Seluruh stok fisik sesuai dengan stok sistem.
              </div>

            ) : (

              <div className="opname-reason-list">

                {adjustments.map((item) => (

                  <div
                    className="opname-reason-card"
                    key={item.id_detail_opname}
                  >

                    <div className="opname-reason-header">

                      <div className="opname-product-info">

                        <strong>
                          {item.produk?.nama_produk || '—'}
                        </strong>

                        <span>
                          {item.produk?.sku || '—'}
                        </span>

                      </div>

                      <strong
                        className={
                          getDifferenceClass(item.selisih)
                        }
                      >
                        {formatDifference(item.selisih)}
                      </strong>

                    </div>

                    <p>
                      {item.alasan_penyesuaian || '—'}
                    </p>

                  </div>

                ))}

              </div>

            )}

          </div>


          {/* INFORMASI */}

          <div className="receiving-info">

            <Info size={19} />

            <p>
              Transaksi stok opname yang telah disimpan
              tidak dapat diubah atau dihapus untuk
              menjaga konsistensi riwayat persediaan.
            </p>

          </div>

        </div>


        {/* FOOTER */}

        <div className="product-modal-footer">

          <button
            type="button"
            className="product-primary"
            onClick={onClose}
          >
            Tutup
          </button>

        </div>

      </section>

    </div>
  )
}
