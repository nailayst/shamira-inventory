import { useEffect, useState } from 'react'

import {
  X,
  Plus,
  Trash2,
  Save,
  Info,
} from 'lucide-react'

import {
  getReceivingSuppliers,
  getReceivingProducts,
  createReceiving,
} from '../services/receivingService'

import '../styles/receiving-modal.css'

function getToday() {
  const date = new Date()

  const year = date.getFullYear()

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0')

  const day = String(
    date.getDate()
  ).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default function ReceivingModal({
  onClose,
  onSuccess,
}) {
  const [suppliers, setSuppliers] = useState([])
  const [products, setProducts] = useState([])

  const [supplierId, setSupplierId] = useState('')
  const [date, setDate] = useState(getToday())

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
      const [supplierData, productData] =
        await Promise.all([
          getReceivingSuppliers(),
          getReceivingProducts(),
        ])

      setSuppliers(supplierData)
      setProducts(productData)

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal memuat data supplier dan produk.'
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
      previous.map((item) =>
        item.id === id
          ? { ...item, [field]: value }
          : item
      )
    )

    setError('')
  }

  function getSelectedProduct(id) {
    return products.find(
      (product) =>
        String(product.id_produk) === String(id)
    )
  }

  function formatNumber(number) {
    return Number(number).toLocaleString('id-ID')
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

    if (!supplierId) {
      setError('Supplier wajib dipilih.')
      return
    }

    if (!date) {
      setError('Tanggal penerimaan wajib diisi.')
      return
    }

    if (date > getToday()) {
      setError(
        'Tanggal penerimaan tidak boleh melebihi hari ini.'
      )
      return
    }

    if (details.length === 0) {
      setError('Minimal satu produk harus ditambahkan.')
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

    setSaving(true)

    let receivingId

    try {
      receivingId = await createReceiving({
        id_supplier: supplierId,
        tanggal_penerimaan: date,
        details,
      })

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal menyimpan penerimaan barang.'
      )

      setSaving(false)
      return
    }

    try {
      await onSuccess(receivingId)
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
        aria-labelledby="receiving-modal-title"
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
            <h2 id="receiving-modal-title">
              Tambah Penerimaan Barang
            </h2>

            <p>
              Catat barang yang diterima dari supplier.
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
                Memuat data supplier dan produk...
              </p>
            ) : (
              <>

                {/* INFORMASI PENERIMAAN */}

                <div className="receiving-form-grid">

                  <div className="product-form-group">
                    <label htmlFor="receiving-supplier">
                      Supplier *
                    </label>

                    <select
                      id="receiving-supplier"
                      value={supplierId}
                      onChange={(event) => {
                        setSupplierId(event.target.value)
                        setError('')
                      }}
                      disabled={saving}
                      required
                    >
                      <option value="">
                        Pilih supplier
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
                  </div>

                  <div className="product-form-group">
                    <label htmlFor="receiving-date">
                      Tanggal Penerimaan *
                    </label>

                    <input
                      id="receiving-date"
                      type="date"
                      value={date}
                      max={getToday()}
                      onChange={(event) => {
                        setDate(event.target.value)
                        setError('')
                      }}
                      disabled={saving}
                      required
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
                      disabled={saving}
                    >
                      <Plus size={16} />
                      Tambah Produk
                    </button>
                  </div>

                  {details.map((item, index) => {
                    const selectedProduct =
                      getSelectedProduct(item.id_produk)

                    return (
                      <div
                        className="receiving-detail-item"
                        key={item.id}
                      >

                        <div className="receiving-item-header">
                          <strong>Produk {index + 1}</strong>

                          <button
                            type="button"
                            className="receiving-remove"
                            onClick={() =>
                              removeDetail(item.id)
                            }
                            disabled={
                              saving || details.length === 1
                            }
                            aria-label={`Hapus produk ${index + 1}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>

                        <div className="receiving-item-grid">

                          <div className="product-form-group">

                            <label
                              htmlFor={`product-${item.id}`}
                            >
                              Produk *
                            </label>

                            <select
                              id={`product-${item.id}`}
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
                                Stok saat ini:{' '}
                                {formatNumber(
                                  selectedProduct.stok
                                )}{' '}
                                {selectedProduct.satuan?.nama_satuan}
                              </span>
                            )}

                          </div>

                          <div className="product-form-group">

                            <label
                              htmlFor={`quantity-${item.id}`}
                            >
                              Jumlah Diterima *
                            </label>

                            <input
                              id={`quantity-${item.id}`}
                              type="number"
                              min="1"
                              max="2147483647"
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
                              disabled={saving}
                              required
                            />

                            {selectedProduct && (
                              <span className="receiving-current-stock">
                                Satuan:{' '}
                                {selectedProduct.satuan?.nama_satuan || '—'}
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
                    <strong>{totalProducts}</strong>
                  </div>

                  <div>
                    <span>Total Jumlah Barang</span>

                    <strong>
                      {formatNumber(totalQuantity)}
                    </strong>
                  </div>

                </div>

                <div className="receiving-info">
                  <Info size={19} />

                  <p>
                    Stok produk akan otomatis bertambah
                    dan riwayat mutasi akan tercatat
                    setelah penerimaan berhasil disimpan.
                  </p>
                </div>

                {suppliers.length === 0 && (
                  <div className="products-error">
                    Belum ada supplier. Tambahkan supplier
                    terlebih dahulu melalui menu Data Supplier.
                  </div>
                )}

                {products.length === 0 && (
                  <div className="products-error">
                    Belum ada produk. Tambahkan produk
                    terlebih dahulu melalui menu Data Produk.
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
                suppliers.length === 0 ||
                products.length === 0
              }
            >
              <Save size={17} />

              {saving
                ? 'Menyimpan...'
                : 'Simpan Penerimaan'}
            </button>

          </div>

        </form>

      </section>
    </div>
  )
}