
import { useEffect, useState } from 'react'

import {
  X,
  Plus,
  Trash2,
  Save,
  Info,
} from 'lucide-react'

import {
  getOutgoingProducts,
  createOutgoing,
} from '../services/outgoingService'

import '../styles/receiving-modal.css'
import '../styles/outgoing-modal.css'

function formatNumber(number) {
  return Number(number).toLocaleString('id-ID')
}

function getToday() {
  return new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
}

export default function OutgoingModal({
  onClose,
  onSuccess,
}) {
  const [products, setProducts] = useState([])

  const [reference, setReference] = useState('')

  const [details, setDetails] = useState([
    {
      id: 1,
      id_produk: '',
      jumlah: '',
    },
  ])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const data = await getOutgoingProducts()

      setProducts(data)

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal memuat data produk.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function addDetail() {
    setDetails((previous) => [
      ...previous,
      {
        id: Math.max(
          ...previous.map((item) => item.id)
        ) + 1,
        id_produk: '',
        jumlah: '',
      },
    ])

    setError('')
  }

  function removeDetail(id) {
    setDetails((previous) =>
      previous.length > 1
        ? previous.filter((item) => item.id !== id)
        : previous
    )

    setError('')
  }

  function updateDetail(id, field, value) {
    setDetails((previous) =>
      previous.map((item) => {
        if (item.id !== id) return item

        if (field === 'id_produk') {
          return {
            ...item,
            id_produk: value,
            jumlah: '',
          }
        }

        return {
          ...item,
          [field]: value,
        }
      })
    )

    setError('')
  }

  function getSelectedProduct(id) {
    return products.find(
      (product) =>
        String(product.id_produk) === String(id)
    )
  }

  const totalProducts = new Set(
    details
      .filter((item) => item.id_produk)
      .map((item) => item.id_produk)
  ).size

  const totalQuantity = details.reduce(
    (total, item) =>
      total + Math.max(0, Number(item.jumlah) || 0),
    0
  )

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving || loading) return

    setError('')

    const normalizedReference =
      reference.trim().toUpperCase()

    // VALIDASI REFERENSI

    if (!normalizedReference) {
      setError('Referensi POS wajib diisi.')
      return
    }

    if (normalizedReference.length > 255) {
      setError(
        'Referensi POS maksimal 255 karakter.'
      )
      return
    }

    // VALIDASI DETAIL

    if (details.length === 0) {
      setError(
        'Minimal satu produk harus ditambahkan.'
      )
      return
    }

    const invalidDetail = details.some(
      (item) =>
        !item.id_produk ||
        !Number.isInteger(Number(item.jumlah)) ||
        Number(item.jumlah) <= 0 ||
        Number(item.jumlah) > 2147483647
    )

    if (invalidDetail) {
      setError(
        'Pastikan semua produk dipilih dan jumlah berupa bilangan bulat lebih dari 0.'
      )
      return
    }

    // VALIDASI PRODUK DUPLIKAT

    const productIds = details.map(
      (item) => Number(item.id_produk)
    )

    if (
      new Set(productIds).size !== productIds.length
    ) {
      setError(
        'Produk yang sama tidak boleh ditambahkan lebih dari satu kali.'
      )
      return
    }

    // VALIDASI KETERSEDIAAN STOK

    for (const item of details) {
      const product = getSelectedProduct(
        item.id_produk
      )

      if (!product) {
        setError('Produk tidak ditemukan.')
        return
      }

      if (
        Number(item.jumlah) > Number(product.stok)
      ) {
        setError(
          `Stok ${product.nama_produk} tidak mencukupi. Stok tersedia: ${formatNumber(product.stok)}.`
        )
        return
      }
    }

    // SIMPAN TRANSAKSI

    setSaving(true)

    let outgoingReference

    try {
      outgoingReference = await createOutgoing({
        referensi: normalizedReference,
        details,
      })

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal menyimpan barang keluar.'
      )

      setSaving(false)
      return
    }

    try {
      await onSuccess(outgoingReference)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="product-modal-overlay"
      onClick={() => !saving && onClose()}
    >
      <section
        className="product-modal receiving-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="outgoing-modal-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !saving) {
            onClose()
          }
        }}
      >

        {/* HEADER */}

        <div className="product-modal-header">

          <div>
            <h2 id="outgoing-modal-title">
              Tambah Barang Keluar
            </h2>

            <p>
              Catat barang keluar melalui simulasi
              integrasi POS.
            </p>
          </div>

          <button
            type="button"
            className="product-modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup modal"
          >
            <X size={22} />
          </button>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="product-modal-body receiving-modal-body">

            {error && (
              <div
                className="products-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {loading ? (
              <p className="receiving-modal-empty">
                Memuat data produk...
              </p>
            ) : (
              <>

                {/* INFORMASI TRANSAKSI */}

                <div className="receiving-form-grid">

                  <div className="product-form-group">

                    <label htmlFor="outgoing-reference">
                      Referensi POS *
                    </label>

                    <input
                      id="outgoing-reference"
                      type="text"
                      placeholder="Contoh: POS-001"
                      value={reference}
                      maxLength={255}
                      onChange={(event) => {
                        setReference(
                          event.target.value.toUpperCase()
                        )
                        setError('')
                      }}
                      disabled={saving}
                      required
                    />

                  </div>

                  <div className="product-form-group">

                    <label htmlFor="outgoing-date">
                      Tanggal Pencatatan
                    </label>

                    <input
                      id="outgoing-date"
                      className="outgoing-readonly"
                      type="text"
                      value={getToday()}
                      readOnly
                    />

                  </div>

                </div>

                {/* DETAIL BARANG */}

                <div className="receiving-detail-section">

                  <div className="receiving-detail-header">

                    <h3>Detail Barang</h3>

                    <button
                      type="button"
                      className="product-refresh"
                      onClick={addDetail}
                      disabled={
                        saving ||
                        details.length >= products.length
                      }
                    >
                      <Plus size={16} />
                      Tambah Produk
                    </button>

                  </div>

                  {details.map((item, index) => {
                    const selectedProduct =
                      getSelectedProduct(item.id_produk)

                    const quantity =
                      Number(item.jumlah) || 0

                    const remainingStock =
                      selectedProduct
                        ? Number(selectedProduct.stok) -
                          quantity
                        : 0

                    const insufficientStock =
                      selectedProduct &&
                      quantity > Number(selectedProduct.stok)

                    return (
                      <div
                        className="receiving-detail-item"
                        key={item.id}
                      >

                        <div className="receiving-item-header">

                          <strong>
                            Produk {index + 1}
                          </strong>

                          <button
                            type="button"
                            className="receiving-remove"
                            onClick={() =>
                              removeDetail(item.id)
                            }
                            disabled={
                              saving ||
                              details.length === 1
                            }
                            aria-label={`Hapus produk ${index + 1}`}
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                        <div className="receiving-item-grid">

                          {/* PILIH PRODUK */}

                          <div className="product-form-group">

                            <label
                              htmlFor={`outgoing-product-${item.id}`}
                            >
                              Produk *
                            </label>

                            <select
                              id={`outgoing-product-${item.id}`}
                              value={item.id_produk}
                              onChange={(event) =>
                                updateDetail(
                                  item.id,
                                  'id_produk',
                                  event.target.value
                                )
                              }
                              disabled={saving}
                              required
                            >

                              <option value="">
                                Pilih produk
                              </option>

                              {products.map((product) => {
                                const alreadySelected =
                                  details.some(
                                    (detail) =>
                                      detail.id !== item.id &&
                                      String(detail.id_produk) ===
                                        String(product.id_produk)
                                  )

                                return (
                                  <option
                                    key={product.id_produk}
                                    value={product.id_produk}
                                    disabled={alreadySelected}
                                  >
                                    {product.sku} - {product.nama_produk}
                                  </option>
                                )
                              })}

                            </select>

                            {selectedProduct && (
                              <span className="receiving-current-stock">

                                Stok tersedia:{' '}

                                {formatNumber(
                                  selectedProduct.stok
                                )}{' '}

                                {selectedProduct.satuan?.nama_satuan}

                              </span>
                            )}

                          </div>

                          {/* JUMLAH KELUAR */}

                          <div className="product-form-group">

                            <label
                              htmlFor={`outgoing-quantity-${item.id}`}
                            >
                              Jumlah Keluar *
                            </label>

                            <input
                              id={`outgoing-quantity-${item.id}`}
                              type="number"
                              min="1"
                              max={
                                selectedProduct?.stok ||
                                2147483647
                              }
                              step="1"
                              placeholder="0"
                              value={item.jumlah}
                              onChange={(event) =>
                                updateDetail(
                                  item.id,
                                  'jumlah',
                                  event.target.value
                                )
                              }
                              disabled={
                                saving ||
                                !selectedProduct
                              }
                              required
                            />

                            {selectedProduct && (
                              <span
                                className={
                                  insufficientStock
                                    ? 'outgoing-stock-error'
                                    : 'outgoing-stock-remaining'
                                }
                              >

                                {insufficientStock
                                  ? 'Stok tidak mencukupi.'
                                  : `Sisa stok: ${formatNumber(
                                      remainingStock
                                    )} ${
                                      selectedProduct.satuan?.nama_satuan || ''
                                    }`}

                              </span>
                            )}

                          </div>

                        </div>

                      </div>
                    )
                  })}

                </div>

                {/* RINGKASAN */}

                <div className="receiving-form-summary">

                  <div>
                    <span>Jenis Produk</span>

                    <strong>
                      {formatNumber(totalProducts)}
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

                <div className="outgoing-info">

                  <Info size={19} />

                  <p>
                    Stok produk akan otomatis berkurang
                    dan riwayat mutasi akan tercatat
                    setelah transaksi berhasil disimpan.
                  </p>

                </div>

                {products.length === 0 && (
                  <div className="products-error">
                    Tidak ada produk dengan stok tersedia.
                    Lakukan penerimaan barang terlebih dahulu.
                  </div>
                )}

              </>
            )}

          </div>

          {/* FOOTER */}

          <div className="product-modal-footer">

            <button
              type="button"
              className="product-refresh"
              onClick={onClose}
              disabled={saving}
            >
              Batal
            </button>

            <button
              type="submit"
              className="product-primary"
              disabled={
                saving ||
                loading ||
                products.length === 0
              }
            >

              <Save size={17} />

              {saving
                ? 'Menyimpan...'
                : 'Simpan Barang Keluar'}

            </button>

          </div>

        </form>

      </section>
    </div>
  )
}
