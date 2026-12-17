
import { useEffect, useState } from 'react'

import {
  X,
  Plus,
  Trash2,
  Info,
} from 'lucide-react'

import {
  getRestockProducts,
  createRestockRequest,
} from '../services/restockService'

import {
  getStockStatus,
} from '../services/monitoringService'


// =============================================
// HELPERS
// =============================================

function getToday() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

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

function formatNumber(value) {
  return Number(value || 0).toLocaleString('id-ID')
}

function getStatusClass(status) {
  switch (status) {
    case 'Aman':
      return 'safe'

    case 'Menipis':
      return 'low'

    case 'Habis':
      return 'empty'

    default:
      return ''
  }
}

function createEmptyItem() {
  return {
    id_produk: '',
    jumlah_pengajuan: '',
  }
}


// =============================================
// COMPONENT
// =============================================

export default function RestockModal({
  onClose,
  onSuccess,
}) {
  const [products, setProducts] = useState([])

  const [tanggalPengajuan, setTanggalPengajuan] =
    useState(getToday)

  const [details, setDetails] = useState([
    createEmptyItem(),
  ])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const today = getToday()


  // =============================================
  // LOAD PRODUCTS
  // =============================================

  useEffect(() => {
    let active = true

    async function loadProducts() {
      try {
        setLoading(true)
        setError('')

        const data = await getRestockProducts()

        if (active) {
          setProducts(data)
        }

      } catch (err) {
        if (active) {
          setError(
            err.message ||
            'Gagal memuat daftar produk.'
          )
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      active = false
    }
  }, [])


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


  // =============================================
  // DETAIL HANDLERS
  // =============================================

  function addItem() {
    setDetails((previous) => [
      ...previous,
      createEmptyItem(),
    ])

    setError('')
  }

  function removeItem(index) {
    if (details.length === 1) return

    setDetails((previous) =>
      previous.filter(
        (_, itemIndex) => itemIndex !== index
      )
    )

    setError('')
  }

  function updateItem(index, field, value) {
    setDetails((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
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

  function getAvailableProducts(index) {
    const selectedIds = details
      .filter((_, itemIndex) => itemIndex !== index)
      .map((item) => String(item.id_produk))

    return products.filter(
      (product) =>
        !selectedIds.includes(
          String(product.id_produk)
        )
    )
  }


  // =============================================
  // FORM VALIDATION
  // =============================================

  function validateForm() {
    if (!tanggalPengajuan) {
      return 'Tanggal pengajuan wajib diisi.'
    }

    if (tanggalPengajuan > today) {
      return 'Tanggal pengajuan tidak boleh melebihi hari ini.'
    }

    if (details.length === 0) {
      return 'Minimal satu produk harus diajukan.'
    }

    const selectedIds = new Set()

    for (let index = 0; index < details.length; index++) {
      const item = details[index]

      if (!item.id_produk) {
        return `Produk ke-${index + 1} wajib dipilih.`
      }

      if (!getSelectedProduct(item.id_produk)) {
        return `Produk ke-${index + 1} tidak valid.`
      }

      const productId = String(item.id_produk)

      if (selectedIds.has(productId)) {
        return 'Produk yang sama tidak boleh diajukan lebih dari satu kali.'
      }

      selectedIds.add(productId)

      if (
        String(item.jumlah_pengajuan).trim() === ''
      ) {
        return `Jumlah pengajuan produk ke-${index + 1} wajib diisi.`
      }

      const quantity = Number(
        item.jumlah_pengajuan
      )

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > 2147483647
      ) {
        return `Jumlah pengajuan produk ke-${index + 1} harus berupa bilangan bulat positif yang valid.`
      }
    }

    return ''
  }


  // =============================================
  // SUBMIT
  // =============================================

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving || loading) return

    setError('')

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    let idPengajuan

    try {
      setSaving(true)

      idPengajuan = await createRestockRequest({
        tanggal_pengajuan: tanggalPengajuan,
        details,
      })

    } catch (err) {
      setError(
        err.message ||
        'Gagal menyimpan pengajuan restock.'
      )

      setSaving(false)
      return
    }

    onSuccess(idPengajuan)
  }


  // =============================================
  // SUMMARY
  // =============================================

  const totalProducts = details.filter(
    (item) => item.id_produk
  ).length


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
        className="product-modal restock-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="restock-modal-title"
      >

        {/* MODAL HEADER */}

        <div className="product-modal-header">

          <div>
            <h2 id="restock-modal-title">
              Tambah Pengajuan Restock
            </h2>

            <p>
              Ajukan kebutuhan persediaan kepada Owner.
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

          <div className="product-modal-body restock-modal-body">

            {/* ERROR */}

            {error && (
              <div
                className="products-error"
                role="alert"
              >
                {error}
              </div>
            )}


            {/* TANGGAL PENGAJUAN */}

            <div className="product-form-group">

              <label htmlFor="tanggal-pengajuan">
                Tanggal Pengajuan *
              </label>

              <input
                id="tanggal-pengajuan"
                type="date"
                value={tanggalPengajuan}
                max={today}
                disabled={saving}
                onChange={(event) =>
                  setTanggalPengajuan(
                    event.target.value
                  )
                }
                required
              />

            </div>


            {/* DETAIL SECTION */}

            <div className="restock-detail-section">

              <div className="restock-detail-header">

                <div>
                  <h3>Detail Produk</h3>

                  <p>
                    Pilih produk yang membutuhkan restock.
                  </p>
                </div>

                <button
                  type="button"
                  className="product-refresh"
                  onClick={addItem}
                  disabled={
                    loading ||
                    saving ||
                    details.length >= products.length
                  }
                >
                  <Plus size={17} />
                  Tambah Produk
                </button>

              </div>


              {/* LOADING STATE */}

              {loading && (
                <div className="restocks-empty">
                  Memuat daftar produk...
                </div>
              )}


              {/* EMPTY PRODUCTS */}

              {!loading && products.length === 0 && (
                <div className="restocks-empty">
                  Tidak ada produk yang tersedia.
                </div>
              )}


              {/* PRODUCT ITEMS */}

              {!loading && products.length > 0 &&

                details.map((item, index) => {
                  const selectedProduct =
                    getSelectedProduct(
                      item.id_produk
                    )

                  const stockStatus = selectedProduct
                    ? getStockStatus(
                        selectedProduct.stok,
                        selectedProduct.stok_minimum
                      )
                    : ''

                  return (
                    <div
                      className="restock-detail-item"
                      key={index}
                    >

                      {/* ITEM HEADER */}

                      <div className="restock-item-header">

                        <h4>Produk {index + 1}</h4>

                        <button
                          type="button"
                          className="restock-remove"
                          aria-label={`Hapus produk ${index + 1}`}
                          disabled={
                            saving ||
                            details.length === 1
                          }
                          onClick={() =>
                            removeItem(index)
                          }
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>


                      {/* PRODUCT SELECT */}

                      <div className="product-form-group">

                        <label
                          htmlFor={`restock-product-${index}`}
                        >
                          Pilih Produk *
                        </label>

                        <select
                          id={`restock-product-${index}`}
                          value={item.id_produk}
                          disabled={saving}
                          onChange={(event) =>
                            updateItem(
                              index,
                              'id_produk',
                              event.target.value
                            )
                          }
                          required
                        >

                          <option value="">
                            Pilih produk
                          </option>

                          {getAvailableProducts(index)
                            .map((product) => (

                              <option
                                key={product.id_produk}
                                value={product.id_produk}
                              >
                                {product.sku} - {product.nama_produk}
                              </option>

                            ))}

                        </select>

                      </div>


                      {/* STOCK INFORMATION */}

                      {selectedProduct && (

                        <div className="restock-stock-information">

                          <div>
                            <span>Stok Aktual</span>

                            <strong>
                              {formatNumber(
                                selectedProduct.stok
                              )}{' '}
                              {selectedProduct.satuan?.nama_satuan}
                            </strong>
                          </div>

                          <div>
                            <span>Stok Minimum</span>

                            <strong>
                              {formatNumber(
                                selectedProduct.stok_minimum
                              )}{' '}
                              {selectedProduct.satuan?.nama_satuan}
                            </strong>
                          </div>

                          <div>
                            <span>Status Stok</span>

                            <strong
                              className={
                                `restock-stock-status ${
                                  getStatusClass(stockStatus)
                                }`
                              }
                            >
                              {stockStatus}
                            </strong>
                          </div>

                        </div>

                      )}


                      {/* REQUEST QUANTITY */}

                      <div className="product-form-group">

                        <label
                          htmlFor={`restock-quantity-${index}`}
                        >
                          Jumlah Pengajuan *
                        </label>

                        <input
                          id={`restock-quantity-${index}`}
                          type="number"
                          min="1"
                          max="2147483647"
                          step="1"
                          placeholder="Masukkan jumlah"
                          value={item.jumlah_pengajuan}
                          disabled={saving}
                          onChange={(event) =>
                            updateItem(
                              index,
                              'jumlah_pengajuan',
                              event.target.value
                            )
                          }
                          required
                        />

                      </div>

                    </div>
                  )
                })

              }

            </div>


            {/* SUMMARY */}

            <div className="restock-form-summary">

              <span>Jumlah Jenis Produk</span>

              <strong>
                {formatNumber(totalProducts)} Produk
              </strong>

            </div>


            {/* INFORMATION */}

            <div className="restock-info">

              <Info size={20} />

              <p>
                Pengajuan akan berstatus Menunggu
                hingga Owner memberikan keputusan.
                Pengajuan ini tidak langsung
                menambah stok produk.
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
              className="product-primary"
              disabled={
                loading ||
                saving ||
                products.length === 0
              }
            >
              {saving
                ? 'Menyimpan...'
                : 'Ajukan Restock'}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}
