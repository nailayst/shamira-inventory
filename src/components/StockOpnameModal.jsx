
import { useEffect, useState } from 'react'

import {
  X,
  Plus,
  Trash2,
  Save,
  Info,
} from 'lucide-react'

import {
  getStockOpnameProducts,
  createStockOpname,
} from '../services/stockOpnameService'

import '../styles/receiving-modal.css'


// =============================================
// HELPERS
// =============================================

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

function createEmptyDetail(id) {
  return {
    id,
    id_produk: '',
    stok_sistem: '',
    stok_fisik: '',
    alasan_penyesuaian: '',
  }
}

function formatNumber(number) {
  return Number(number).toLocaleString('id-ID')
}

function getDifference(item) {
  if (
    !item.id_produk ||
    item.stok_fisik === ''
  ) {
    return null
  }

  const physical = Number(item.stok_fisik)

  if (
    !Number.isInteger(physical) ||
    physical < 0 ||
    physical > 2147483647
  ) {
    return null
  }

  return physical - Number(item.stok_sistem)
}


// =============================================
// COMPONENT
// =============================================

export default function StockOpnameModal({
  onClose,
  onSuccess,
}) {
  const [products, setProducts] = useState([])

  const [date, setDate] = useState(getToday())

  const [details, setDetails] = useState([
    createEmptyDetail(1),
  ])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')


  // =============================================
  // LOAD PRODUCTS
  // =============================================

  async function loadProducts() {
    setLoading(true)
    setError('')

    try {
      const data = await getStockOpnameProducts()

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
    loadProducts()
  }, [])


  // =============================================
  // DETAIL MANAGEMENT
  // =============================================

  function addDetail() {
    setDetails((previous) => [
      ...previous,
      createEmptyDetail(
        Math.max(
          ...previous.map((item) => item.id)
        ) + 1
      ),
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

  function selectProduct(id, productId) {
    const product = products.find(
      (item) =>
        String(item.id_produk) === String(productId)
    )

    setDetails((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              id_produk: productId,
              stok_sistem: product
                ? Number(product.stok)
                : '',
              stok_fisik: '',
              alasan_penyesuaian: '',
            }
          : item
      )
    )

    setError('')
  }

  function updateDetail(id, field, value) {
    setDetails((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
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


  // =============================================
  // SUMMARY
  // =============================================

  const totalProducts = details.filter(
    (item) => getDifference(item) !== null
  ).length

  const totalAdjustments = details.filter(
    (item) => {
      const difference = getDifference(item)

      return (
        difference !== null &&
        difference !== 0
      )
    }
  ).length


  // =============================================
  // SUBMIT
  // =============================================

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving || loading) return

    setError('')

    if (!date) {
      setError('Tanggal stok opname wajib diisi.')
      return
    }

    if (date > getToday()) {
      setError(
        'Tanggal stok opname tidak boleh melebihi hari ini.'
      )
      return
    }

    if (details.length === 0) {
      setError(
        'Minimal satu produk harus ditambahkan.'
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

    for (const item of details) {

      const product = getSelectedProduct(
        item.id_produk
      )

      if (!product) {
        setError('Semua produk wajib dipilih.')
        return
      }

      if (item.stok_fisik.trim() === '') {
        setError(
          `Stok fisik ${product.nama_produk} wajib diisi.`
        )
        return
      }

      const physical = Number(item.stok_fisik)

      if (
        !Number.isInteger(physical) ||
        physical < 0 ||
        physical > 2147483647
      ) {
        setError(
          `Stok fisik ${product.nama_produk} harus berupa bilangan bulat minimal 0.`
        )
        return
      }

      const difference = getDifference(item)

      if (
        difference !== 0 &&
        !item.alasan_penyesuaian.trim()
      ) {
        setError(
          `Alasan penyesuaian ${product.nama_produk} wajib diisi.`
        )
        return
      }
    }

    setSaving(true)

    let opnameId

    try {
      opnameId = await createStockOpname({
        tanggal_opname: date,

        details: details.map((item) => ({
          id_produk: item.id_produk,
          stok_sistem: item.stok_sistem,
          stok_fisik: item.stok_fisik,

          alasan_penyesuaian:
            getDifference(item) === 0
              ? ''
              : item.alasan_penyesuaian,
        })),
      })

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal menyimpan stok opname.'
      )

      setSaving(false)
      return
    }

    try {
      await onSuccess(opnameId)

    } finally {
      setSaving(false)
    }
  }


  // =============================================
  // MODAL
  // =============================================

  return (
    <div
      className="product-modal-overlay"
      onClick={() => !saving && onClose()}
    >

      <section
        className="product-modal receiving-modal opname-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="opname-modal-title"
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
            <h2 id="opname-modal-title">
              Tambah Stok Opname
            </h2>

            <p>
              Catat hasil pemeriksaan stok fisik produk.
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

            {/* ERROR MESSAGE */}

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

                {/* TANGGAL */}

                <div className="product-form-group">

                  <label htmlFor="opname-date">
                    Tanggal Stok Opname *
                  </label>

                  <input
                    id="opname-date"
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


                {/* DETAIL PEMERIKSAAN */}

                <div className="receiving-detail-section">

                  <div className="receiving-detail-header">

                    <h3>Detail Pemeriksaan</h3>

                    <button
                      type="button"
                      className="product-refresh"
                      onClick={addDetail}
                      disabled={
                        saving ||
                        products.length === 0 ||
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

                    const difference =
                      getDifference(item)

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


                        {/* PILIH PRODUK */}

                        <div className="product-form-group">

                          <label
                            htmlFor={`opname-product-${item.id}`}
                          >
                            Produk *
                          </label>

                          <select
                            id={`opname-product-${item.id}`}
                            value={item.id_produk}
                            onChange={(event) =>
                              selectProduct(
                                item.id,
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
                              Satuan:{' '}
                              {selectedProduct.satuan?.nama_satuan || '—'}
                            </span>
                          )}

                        </div>


                        {/* STOK SISTEM, FISIK, SELISIH */}

                        <div className="opname-stock-grid">

                          <div className="product-form-group">

                            <label
                              htmlFor={`system-stock-${item.id}`}
                            >
                              Stok Sistem
                            </label>

                            <input
                              id={`system-stock-${item.id}`}
                              type="text"
                              value={
                                selectedProduct
                                  ? formatNumber(item.stok_sistem)
                                  : '—'
                              }
                              className="opname-readonly"
                              readOnly
                            />

                          </div>


                          <div className="product-form-group">

                            <label
                              htmlFor={`physical-stock-${item.id}`}
                            >
                              Stok Fisik *
                            </label>

                            <input
                              id={`physical-stock-${item.id}`}
                              type="number"
                              min="0"
                              max="2147483647"
                              step="1"
                              placeholder="0"
                              value={item.stok_fisik}
                              onChange={(event) =>
                                updateDetail(
                                  item.id,
                                  'stok_fisik',
                                  event.target.value
                                )
                              }
                              disabled={
                                saving || !selectedProduct
                              }
                              required
                            />

                          </div>


                          <div className="product-form-group">

                            <label
                              htmlFor={`difference-${item.id}`}
                            >
                              Selisih
                            </label>

                            <input
                              id={`difference-${item.id}`}
                              type="text"
                              className={
                                `opname-readonly ${
                                  difference > 0
                                    ? 'opname-positive'
                                    : difference < 0
                                      ? 'opname-negative'
                                      : ''
                                }`
                              }
                              value={
                                difference === null
                                  ? '—'
                                  : difference > 0
                                    ? `+${formatNumber(difference)}`
                                    : formatNumber(difference)
                              }
                              readOnly
                            />

                          </div>

                        </div>


                        {/* ALASAN PENYESUAIAN */}

                        {difference !== null &&
                          difference !== 0 && (

                          <div className="product-form-group">

                            <label
                              htmlFor={`reason-${item.id}`}
                            >
                              Alasan Penyesuaian *
                            </label>

                            <textarea
                              id={`reason-${item.id}`}
                              rows={3}
                              className="opname-reason"
                              placeholder="Contoh: Barang rusak, kesalahan pencatatan, atau selisih hasil pemeriksaan."
                              value={item.alasan_penyesuaian}
                              onChange={(event) =>
                                updateDetail(
                                  item.id,
                                  'alasan_penyesuaian',
                                  event.target.value
                                )
                              }
                              disabled={saving}
                              required
                            />

                          </div>

                        )}

                      </div>

                    )
                  })}

                </div>


                {/* RINGKASAN */}

                <div className="receiving-form-summary">

                  <div>
                    <span>Produk Diperiksa</span>

                    <strong>
                      {formatNumber(totalProducts)}
                    </strong>
                  </div>

                  <div>
                    <span>Produk Disesuaikan</span>

                    <strong>
                      {formatNumber(totalAdjustments)}
                    </strong>
                  </div>

                </div>


                {/* INFORMASI */}

                <div className="receiving-info">

                  <Info size={19} />

                  <p>
                    Stok produk akan disesuaikan
                    berdasarkan hasil pemeriksaan fisik.
                    Setiap selisih akan dicatat dalam
                    riwayat mutasi.
                  </p>

                </div>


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
                products.length === 0
              }
            >
              <Save size={17} />

              {saving
                ? 'Menyimpan...'
                : 'Simpan Stok Opname'}
            </button>

          </div>

        </form>

      </section>

    </div>
  )
}
