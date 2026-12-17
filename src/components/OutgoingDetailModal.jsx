
import { useEffect, useRef } from 'react'

import {
  X,
  Info,
  CheckCircle2,
} from 'lucide-react'

import '../styles/receiving-detail-modal.css'
import '../styles/outgoing-modal.css'

function formatDate(date) {
  if (!date) return '—'

  return new Date(date).toLocaleDateString(
    'id-ID',
    {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }
  )
}

function formatNumber(number) {
  return Number(number).toLocaleString('id-ID')
}

export default function OutgoingDetailModal({
  outgoing,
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

  if (!outgoing) return null

  const details = outgoing.details || []

  return (
    <div
      className="product-modal-overlay"
      onClick={onClose}
    >
      <section
        className="product-modal receiving-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="outgoing-detail-title"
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
            <h2 id="outgoing-detail-title">
              Detail Barang Keluar
            </h2>

            <p>
              Informasi transaksi simulasi integrasi POS.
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

              <span>Referensi POS</span>

              <strong>
                {outgoing.referensi}
              </strong>

            </div>

            <div className="receiving-view-field">

              <span>Tanggal Pencatatan</span>

              <strong>
                {formatDate(outgoing.tanggal_mutasi)}
              </strong>

            </div>

            <div className="receiving-view-field">

              <span>Sumber Transaksi</span>

              <strong>Simulasi POS</strong>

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

            <h3>Detail Barang Keluar</h3>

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

                      <tr key={item.id_mutasi}>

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
                {formatNumber(outgoing.total_produk)}
              </strong>

            </div>

            <div>

              <span>Total Jumlah Barang</span>

              <strong>
                {formatNumber(outgoing.total_jumlah)}
              </strong>

            </div>

          </div>

          {/* INFORMASI */}

          <div className="outgoing-info">

            <Info size={19} />

            <p>
              Transaksi barang keluar yang telah
              tercatat tidak dapat diubah atau dihapus
              untuk menjaga konsistensi stok dan
              riwayat mutasi.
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
