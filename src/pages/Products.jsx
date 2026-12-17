import { useEffect, useState } from 'react'

import {
  Package,
  Search,
  Plus,
  Pencil,
  CheckCircle,
  Tags,
  Boxes,
  Trash2,
} from 'lucide-react'

import {
  getProducts,
  getCategories,
  getUnits,
  deleteProduct,
} from '../services/productService'

import {
  getStockStatus,
  formatRupiah,
  formatNumber,
} from '../utils/stockUtils'

import ProductModal from '../components/ProductModal'
import MasterDataModal from '../components/MasterDataModal'

import '../styles/products.css'

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [units, setUnits] = useState([])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  const [deleting, setDeleting] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [masterModal, setMasterModal] = useState(null)

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [
        productData,
        categoryData,
        unitData,
      ] = await Promise.all([
        getProducts(),
        getCategories(),
        getUnits(),
      ])

      setProducts(productData)
      setCategories(categoryData)
      setUnits(unitData)

      setCategory((current) =>
        categoryData.some(
          (item) =>
            String(item.id_kategori) === current
        )
          ? current
          : ''
      )
    } catch (err) {
      setError('Gagal memuat data produk.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function clearMessages() {
    setSuccess('')
    setActionError('')
  }

  function openAddModal() {
    setSelectedProduct(null)
    clearMessages()
    setModalOpen(true)
  }

  function openEditModal(product) {
    setSelectedProduct(product)
    clearMessages()
    setModalOpen(true)
  }

  function openMasterModal(type) {
    clearMessages()
    setMasterModal(type)
  }

  function closeModal() {
    setModalOpen(false)
    setSelectedProduct(null)
  }

  function handleSuccess(message) {
    closeModal()
    setSuccess(message)
    setActionError('')
    loadData()
  }

  async function handleDelete(product) {
    if (deleting) return

    clearMessages()

    if (Number(product.stok) !== 0) {
      setActionError(
        'Produk tidak dapat dihapus karena masih memiliki stok.'
      )
      return
    }

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus produk "${product.nama_produk}"?\n\nData yang dihapus tidak dapat dikembalikan.`
    )

    if (!confirmed) return

    setDeleting(true)

    try {
      await deleteProduct(product.id_produk)

      setSuccess('Produk berhasil dihapus.')

      await loadData()
    } catch (err) {
      console.error(err)

      if (err.code === '23503') {
        setActionError(
          'Produk tidak dapat dihapus karena memiliki riwayat transaksi atau masih digunakan oleh data lain.'
        )
      } else if (err.code === '42501') {
        setActionError(
          'Anda tidak memiliki izin menghapus produk.'
        )
      } else {
        setActionError(
          err.message || 'Gagal menghapus produk.'
        )
      }
    } finally {
      setDeleting(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    const keyword = search.trim().toLowerCase()

    const sku = String(
      product.sku ?? product.SKU ?? ''
    ).toLowerCase()

    const matchesSearch =
      product.nama_produk.toLowerCase().includes(keyword) ||
      sku.includes(keyword)

    const matchesCategory =
      !category ||
      String(product.id_kategori) === category

    const matchesStatus =
      !status ||
      getStockStatus(
        product.stok,
        product.stok_minimum
      ) === status

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStatus
    )
  })

  const busy = loading || deleting || Boolean(error)

  return (
    <div className="products-page">
      <div className="products-heading">
        <div>
          <h1>Data Produk</h1>

          <p>
            Kelola data produk inventaris
            Shamira Daily Wear.
          </p>
        </div>

        <div className="products-heading-actions">
          <button
            type="button"
            className="product-refresh"
            onClick={() => openMasterModal('kategori')}
            disabled={busy}
          >
            <Tags size={17} />
            Kelola Kategori
          </button>

          <button
            type="button"
            className="product-refresh"
            onClick={() => openMasterModal('satuan')}
            disabled={busy}
          >
            <Boxes size={17} />
            Kelola Satuan
          </button>

          <button
            type="button"
            className="product-primary"
            onClick={openAddModal}
            disabled={
              busy ||
              categories.length === 0 ||
              units.length === 0
            }
          >
            <Plus size={19} />
            Tambah Produk
          </button>
        </div>
      </div>

      {success && (
        <div className="products-success" role="status">
          <CheckCircle size={19} />
          {success}
        </div>
      )}

      {actionError && (
        <div className="products-error" role="alert">
          {actionError}
        </div>
      )}

      {!loading &&
        !error &&
        (categories.length === 0 ||
          units.length === 0) && (
          <div className="products-warning">
            Tambahkan kategori dan satuan melalui menu
            Kelola Kategori dan Kelola Satuan sebelum
            menambahkan produk.
          </div>
        )}

      <section className="products-card">
        <div className="products-card-heading">
          <h2>Daftar Produk</h2>

          <p>
            {formatNumber(products.length)} produk terdaftar
          </p>
        </div>

        <div className="products-toolbar">
          <div className="product-search">
            <Search size={19} />

            <input
              type="search"
              placeholder="Cari nama produk atau SKU..."
              aria-label="Cari produk"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter kategori"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Semua Kategori</option>

            {categories.map((item) => (
              <option
                key={item.id_kategori}
                value={item.id_kategori}
              >
                {item.nama_kategori}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter status stok"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Semua Status</option>
            <option value="Aman">Aman</option>
            <option value="Menipis">Menipis</option>
            <option value="Habis">Habis</option>
          </select>
        </div>

        {error && (
          <div className="products-error" role="alert">
            {error}
          </div>
        )}

        <div className="products-table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Satuan</th>
                <th>Harga Beli</th>
                <th>Stok</th>
                <th>Stok Minimum</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="products-empty">
                    Memuat data produk...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={9} className="products-empty">
                    Data tidak dapat ditampilkan.
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="products-empty">
                      <Package size={40} />

                      <h3>
                        {products.length === 0
                          ? 'Belum ada produk'
                          : 'Produk tidak ditemukan'}
                      </h3>

                      <p>
                        {products.length === 0
                          ? 'Tambahkan produk untuk mulai mengelola inventaris.'
                          : 'Coba ubah pencarian atau filter.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const stockStatus = getStockStatus(
                    product.stok,
                    product.stok_minimum
                  )

                  return (
                    <tr key={product.id_produk}>
                      <td>
                        {product.sku ?? product.SKU}
                      </td>

                      <td className="product-name">
                        {product.nama_produk}
                      </td>

                      <td>
                        {product.kategori?.nama_kategori || '-'}
                      </td>

                      <td>
                        {product.satuan?.nama_satuan || '-'}
                      </td>

                      <td>
                        {formatRupiah(product.harga_beli)}
                      </td>

                      <td>
                        {formatNumber(product.stok)}
                      </td>

                      <td>
                        {formatNumber(product.stok_minimum)}
                      </td>

                      <td>
                        <span
                          className={`stock-status stock-${stockStatus.toLowerCase()}`}
                        >
                          {stockStatus}
                        </span>
                      </td>

                      <td>
                        <div className="product-row-actions">
                          <button
                            type="button"
                            className="product-edit"
                            onClick={() => openEditModal(product)}
                            disabled={deleting}
                            title="Edit produk"
                            aria-label={`Edit ${product.nama_produk}`}
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="product-delete"
                            onClick={() => handleDelete(product)}
                            disabled={deleting}
                            title="Hapus produk"
                            aria-label={`Hapus ${product.nama_produk}`}
                          >
                            <Trash2 size={15} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="products-table-footer">
          Menampilkan {filteredProducts.length} dari{' '}
          {products.length} produk
        </div>
      </section>

      {modalOpen && (
        <ProductModal
          product={selectedProduct}
          categories={categories}
          units={units}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />
      )}

      {masterModal && (
        <MasterDataModal
          type={masterModal}
          items={
            masterModal === 'kategori'
              ? categories
              : units
          }
          onClose={() => setMasterModal(null)}
          onSuccess={loadData}
        />
      )}
    </div>
  )
}