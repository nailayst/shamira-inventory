
import { useEffect, useState } from 'react'

import {
  X,
  CheckCircle,
  XCircle,
  Info,
  Circle,
} from 'lucide-react'

import {
  decideRestockRequest,
} from '../services/restockService'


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


// =============================================
// COMPONENT
// =============================================

export default function RestockDecisionModal({
  request,
  onClose,
  onSuccess,
}) {
  const [decision, setDecision] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')


  // =============================================
  // ESCAPE KEY
  // =============================================

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) {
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
  }, [onClose, saving])


  if (!request) return null


  // =============================================
  // PREPARE DATA
  // =============================================

  const details = request.detail_restock || []

  const isPending =
    request.status_pengajuan === 'Menunggu'

  const decisionOptions = [
    {
      value: 'Disetujui',
      title: 'Setujui',
      description: 'Terima pengajuan restock',
      icon: CheckCircle,
      color: 'approved',
    },
    {
      value: 'Ditolak',
      title: 'Tolak',
      description: 'Tolak pengajuan restock',
      icon: XCircle,
      color: 'rejected',
    },
  ]


  // =============================================
  // VALIDATION
  // =============================================

  function validateForm() {
    if (!isPending) {
      return 'Pengajuan ini sudah diproses sebelumnya.'
    }

    if (
      decision !== 'Disetujui' &&
      decision !== 'Ditolak'
    ) {
      return 'Silakan pilih keputusan terlebih dahulu.'
    }

    if (
      decision === 'Ditolak' &&
      !note.trim()
    ) {
      return 'Alasan penolakan wajib diisi.'
    }

    return ''
  }


  // =============================================
  // SUBMIT DECISION
  // =============================================

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    const reference = formatReference(
      request.id_pengajuan
    )

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin ${
        decision === 'Disetujui'
          ? 'menyetujui'
          : 'menolak'
      } pengajuan ${reference}?\n\n` +
      'Keputusan yang telah disimpan tidak dapat diubah.'
    )

    if (!confirmed) return

    let idPengajuan

    try {
      setSaving(true)

      idPengajuan = await decideRestockRequest({
        id_pengajuan: request.id_pengajuan,
        status_pengajuan: decision,
        catatan_keputusan: note,
      })

    } catch (err) {
      setError(
        err.message ||
        'Gagal menyimpan keputusan restock.'
      )

      setSaving(false)
      return
    }

    onSuccess(idPengajuan, decision)
  }


  // =============================================
  // MODAL
  // =============================================

  return (
    <div
      className="product-modal-overlay"
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !saving
        ) {
          onClose()
        }
      }}
    >

      <div
        className="product-modal restock-decision-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="restock-decision-title"
      >

        {/* MODAL HEADER */}

        <div className="product-modal-header">

          <div>
            <h2 id="restock-decision-title">
              Proses Pengajuan Restock
            </h2>

            <p>
              Berikan keputusan terhadap
              pengajuan persediaan.
            </p>
          </div>

          <button
            type="button"
            className="product-modal-close"
            aria-label="Tutup modal"
            onClick={onClose}
            disabled={saving}
          >
            <X size={22} />
          </button>

        </div>


        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          noValidate
        >

          <div className="product-modal-body restock-decision-modal-body">

            {/* ERROR MESSAGE */}

            {error && (
              <div
                className="products-error"
                role="alert"
              >
                {error}
              </div>
            )}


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
                    className={`restock-status ${
                      request.status_pengajuan === 'Menunggu'
                        ? 'pending'
                        : request.status_pengajuan === 'Disetujui'
                          ? 'approved'
                          : 'rejected'
                    }`}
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
                    Periksa kebutuhan persediaan
                    sebelum memberikan keputusan.
                  </p>
                </div>

              </div>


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
                                {formatNumber(
                                  product?.stok
                                )}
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

              <div className="restock-detail-note">

                <Info size={16} />

                <span>
                  Informasi stok mengikuti data
                  persediaan saat pengajuan dimuat.
                </span>

              </div>

            </div>


            {/* DECISION OPTIONS */}

            <div className="restock-decision-form">

              <div className="restock-detail-header">

                <div>
                  <h3>Keputusan Owner *</h3>

                  <p>
                    Pilih keputusan untuk
                    pengajuan restock ini.
                  </p>
                </div>

              </div>

              <div
                className="restock-decision-options"
                role="group"
                aria-label="Keputusan Owner"
              >

                {decisionOptions.map((option) => {
                  const Icon = option.icon

                  const selected =
                    decision === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={
                        `restock-decision-option ${
                          option.color
                        } ${selected ? 'selected' : ''}`
                      }
                      aria-pressed={selected}
                      disabled={saving || !isPending}
                      onClick={() => {
                        setDecision(option.value)
                        setError('')
                      }}
                    >

                      <Icon size={25} />

                      <div className="restock-option-content">

                        <strong>{option.title}</strong>

                        <span>{option.description}</span>

                      </div>

                      {selected
                        ? <CheckCircle size={19} />
                        : <Circle size={19} />
                      }

                    </button>
                  )
                })}

              </div>

            </div>


            {/* DECISION NOTES */}

            <div className="product-form-group">

              <label htmlFor="restock-decision-note">
                Catatan Keputusan{' '}
                {decision === 'Ditolak'
                  ? '*'
                  : '(Opsional)'}
              </label>

              <textarea
                id="restock-decision-note"
                className="restock-decision-textarea"
                rows={4}
                value={note}
                disabled={saving || !isPending}
                required={decision === 'Ditolak'}
                placeholder={
                  decision === 'Ditolak'
                    ? 'Masukkan alasan penolakan...'
                    : 'Masukkan catatan keputusan...'
                }
                onChange={(event) => {
                  setNote(event.target.value)
                  setError('')
                }}
              />

              {decision === 'Ditolak' && (
                <span className="restock-note-hint">
                  Alasan penolakan wajib diisi
                  agar Staf Gudang mengetahui
                  alasan pengajuan ditolak.
                </span>
              )}

            </div>


            {/* INFORMATION */}

            <div className="restock-info">

              <Info size={20} />

              <p>
                Keputusan yang telah disimpan
                tidak dapat diubah.
                Persetujuan restock tidak langsung
                menambah stok produk.
                Penambahan stok dilakukan melalui
                modul Penerimaan Barang.
              </p>

            </div>

          </div>


          {/* MODAL FOOTER */}

          <div className="product-modal-footer">

            <button
              type="button"
              className="product-refresh"
              disabled={saving}
              onClick={onClose}
            >
              Batal
            </button>

            <button
              type="submit"
              className={
                `restock-submit-decision ${
                  decision === 'Disetujui'
                    ? 'approved'
                    : decision === 'Ditolak'
                      ? 'rejected'
                      : ''
                }`
              }
              disabled={
                saving ||
                !decision ||
                !isPending
              }
            >

              {saving
                ? 'Menyimpan...'
                : decision === 'Disetujui'
                  ? 'Setujui Pengajuan'
                  : decision === 'Ditolak'
                    ? 'Tolak Pengajuan'
                    : 'Simpan Keputusan'}

            </button>

          </div>

        </form>

      </div>

    </div>
  )
}
