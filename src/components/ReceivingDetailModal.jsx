
import { useEffect, useRef } from 'react'

import {
  X,
  Info,
  CheckCircle2,
} from 'lucide-react'

import '../styles/receiving-detail-modal.css'

function formatReference(id) {
  return `PN-${String(id).padStart(3, '0')}`
}

function formatDate(date) {
  if (!date) return '—'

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

export default function ReceivingDetailModal({
  receiving,
  onClose,
}) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const previousFocus = document.activeElement

    closeButtonRef.current?.focus()

    return () => {
      previousFocus?.focus()
    }
  }, [])

  if (!receiving) return null

  const details = receiving.detail_penerimaan || []

  const totalQuantity = details.reduce(
    (total, item) => total + Number(item.jumlah),
    0
  )

  return (
    <div
      className="product-modal-overlay"
      onClick={onClose}
    >
      <section
        className="product-modal receiving-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receiving-detail-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onClose()
          }

          if (event.key === 'Tab') {
            const buttons =
              event.currentTarget.querySelectorAll('button')

            const first = buttons[0]
            const last = buttons[buttons.length - 1]

            if (
              event.shiftKey &&
              document.activeElement === first
            ) {
              event.preventDefault()
              last?.focus()
            } else if (
              !event.shiftKey &&
              document.activeElement === last
            ) {
              event.preventDefault()
              first?.focus()
            }
          }
        }}
      >

        {/* HEADER */}

        <div className="product-modal-header">
          <div>
            <h2 id="receiving-detail-title">
              Detail Penerimaan Barang
            </h2>

            <p>
              Informasi transaksi penerimaan barang.
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className="product-modal-close"
            onClick={onClose}
            aria-label="Tutup detail"
          >
            <X size={22} />
          </button>
        </div>

        {/* BODY */}

        <div className="product-modal-body receiving-view-body">

          {/* INFORMASI TRANSAKSI */}

          <div className="receiving-view-information">

            <div className="receiving-view-field">
              <span>Referensi Penerimaan</span>

              <strong>
                {formatReference(
                  receiving.id_penerimaan
                )}
              </strong>
            </div>

            <div className="receiving-view-field">
              <span>Tanggal Penerimaan</span>

              <strong>
                {formatDate(
                  receiving.tanggal_penerimaan
                )}
              </strong>
            </div>

            <div className="receiving-view-field">
              <span>Supplier</span>

              <strong>
                {receiving.supplier?.nama_supplier || '—'}
              </strong>
            </div>

            <div className="receiving-view-field">
              <span>Status Transaksi</span>

              <div className="receiving-view-status">
                <CheckCircle2 size={15} />
                Tercatat
              </div>
            </div>

          </div>

          {/* DETAIL BARANG */}

          <div className="receiving-view-section">

            <h3>Detail Barang Diterima</h3>

            <div className="receiving-view-table-wrapper">

              <table className="receiving-view-table">

                <thead>
                  <tr>
                    <th>No.</th>
                    <th>SKU</th>
                    <th>Nama Produk</th>
                    <th>Satuan</th>
                    <th>Jumlah</th>
                  </tr>
                </thead>

                <tbody>

                  {details.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="receiving-view-empty"
                      >
                        Tidak ada detail barang.
                      </td>
                    </tr>
                  ) : (
                    details.map((item, index) => (
                      <tr key={item.id_detail_penerimaan}>

                        <td>{index + 1}</td>

                        <td>
                          {item.produk?.sku || '—'}
                        </td>

                        <td>
                          <strong>
                            {item.produk?.nama_produk || '—'}
                          </strong>
                        </td>

                        <td>
                          {item.produk?.satuan?.nama_satuan || '—'}
                        </td>

                        <td>
                          {formatNumber(item.jumlah)}
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>

          {/* RINGKASAN */}

          <div className="receiving-view-summary">

            <div>
              <span>Jenis Produk</span>

              <strong>
                {formatNumber(details.length)}
              </strong>
            </div>

            <div>
              <span>Total Jumlah Barang</span>

              <strong>
                {formatNumber(totalQuantity)}
              </strong>
            </div>

          </div>

          {/* INFORMASI */}

          <div className="receiving-view-info">
            <Info size={19} />

            <p>
              Transaksi penerimaan yang telah tercatat
              tidak dapat diubah atau dihapus untuk
              menjaga konsistensi stok dan riwayat mutasi.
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
