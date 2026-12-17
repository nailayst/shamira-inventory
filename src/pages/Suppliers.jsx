import { useEffect, useState } from 'react'

import {
  Truck,
  Search,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  AlertTriangle,
  X,
} from 'lucide-react'

import {
  getSuppliers,
  deleteSupplier,
} from '../services/supplierService'

import SupplierModal from '../components/SupplierModal'

import '../styles/suppliers.css'

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [selectedSupplier, setSelectedSupplier] =
    useState(null)

  const [deleteTarget, setDeleteTarget] =
    useState(null)

  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  // ========================================
  // LOAD DATA
  // ========================================

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const data = await getSuppliers()

      setSuppliers(data)
    } catch (err) {
      console.error(err)
      setError('Gagal memuat data supplier.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // ========================================
  // ADD AND EDIT MODAL
  // ========================================

  function openAddModal() {
    setSelectedSupplier(null)
    setSuccess('')
    setModalOpen(true)
  }

  function openEditModal(supplier) {
    setSelectedSupplier(supplier)
    setSuccess('')
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setSelectedSupplier(null)
  }

  function handleSuccess(message) {
    closeModal()
    setSuccess(message)
    loadData()
  }

  // ========================================
  // DELETE SUPPLIER
  // ========================================

  function openDeleteModal(supplier) {
    setSuccess('')
    setDeleteError('')
    setDeleteTarget(supplier)
  }

  function closeDeleteModal() {
    if (deleting) return

    setDeleteTarget(null)
    setDeleteError('')
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return

    setDeleting(true)
    setDeleteError('')

    try {
      await deleteSupplier(
        deleteTarget.id_supplier
      )

      setDeleteTarget(null)
      setSuccess('Supplier berhasil dihapus.')

      await loadData()
    } catch (err) {
      console.error(err)

      if (err.code === '23503') {
        setDeleteError(
          'Supplier tidak dapat dihapus karena masih memiliki riwayat penerimaan barang.'
        )
      } else if (
        err.code === '42501' ||
        err.code === 'PGRST116'
      ) {
        setDeleteError(
          'Supplier tidak ditemukan atau Anda tidak memiliki izin menghapusnya.'
        )
      } else {
        setDeleteError(
          err.message ||
          'Gagal menghapus supplier.'
        )
      }
    } finally {
      setDeleting(false)
    }
  }

  // ========================================
  // SEARCH
  // ========================================

  const filteredSuppliers = suppliers.filter(
    (supplier) => {
      const keyword = search.trim().toLowerCase()

      const name = String(
        supplier.nama_supplier ?? ''
      ).toLowerCase()

      const information = String(
        supplier.informasi_supplier ?? ''
      ).toLowerCase()

      return (
        name.includes(keyword) ||
        information.includes(keyword)
      )
    }
  )

  return (
    <div className="suppliers-page">

      <div className="suppliers-heading">
        <div>
          <h1>Data Supplier</h1>

          <p>
            Kelola data supplier Shamira Daily Wear.
          </p>
        </div>

        <button
          type="button"
          className="supplier-primary"
          onClick={openAddModal}
          disabled={loading || Boolean(error)}
        >
          <Plus size={19} />
          Tambah Supplier
        </button>
      </div>

      {success && (
        <div
          className="suppliers-success"
          role="status"
        >
          <CheckCircle size={19} />
          {success}
        </div>
      )}

      <section className="suppliers-card">

        <div className="suppliers-card-heading">
          <h2>Daftar Supplier</h2>

          <p>
            {suppliers.length} supplier terdaftar
          </p>
        </div>

        <div className="suppliers-toolbar">
          <div className="supplier-search">
            <Search size={19} />

            <input
              type="search"
              placeholder="Cari nama atau informasi supplier..."
              aria-label="Cari supplier"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>
        </div>

        {error && (
          <div
            className="suppliers-error"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="suppliers-table-wrapper">
          <table className="suppliers-table">

            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Supplier</th>
                <th>Informasi Supplier</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="suppliers-empty"
                  >
                    Memuat data supplier...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={4}
                    className="suppliers-empty"
                  >
                    Data tidak dapat ditampilkan.
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="suppliers-empty">
                      <Truck size={40} />

                      <h3>
                        {suppliers.length === 0
                          ? 'Belum ada supplier'
                          : 'Supplier tidak ditemukan'}
                      </h3>

                      <p>
                        {suppliers.length === 0
                          ? 'Tambahkan supplier untuk mulai mengelola penerimaan barang.'
                          : 'Coba gunakan kata kunci lainnya.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map(
                  (supplier, index) => (
                    <tr key={supplier.id_supplier}>

                      <td>{index + 1}</td>

                      <td className="supplier-name">
                        {supplier.nama_supplier}
                      </td>

                      <td className="supplier-information">
                        {supplier.informasi_supplier || '-'}
                      </td>

                      <td>
                        <div className="supplier-actions">

                          <button
                            type="button"
                            className="supplier-edit"
                            onClick={() =>
                              openEditModal(supplier)
                            }
                            title="Edit supplier"
                            aria-label={`Edit ${supplier.nama_supplier}`}
                          >
                            <Pencil size={16} />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="supplier-delete"
                            onClick={() =>
                              openDeleteModal(supplier)
                            }
                            title="Hapus supplier"
                            aria-label={`Hapus ${supplier.nama_supplier}`}
                          >
                            <Trash2 size={16} />
                            Hapus
                          </button>

                        </div>
                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>
          </table>
        </div>

        <div className="suppliers-table-footer">
          Menampilkan {filteredSuppliers.length} dari{' '}
          {suppliers.length} supplier
        </div>

      </section>

      {/* ADD AND EDIT MODAL */}

      {modalOpen && (
        <SupplierModal
          supplier={selectedSupplier}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />
      )}

      {/* DELETE CONFIRMATION */}

      {deleteTarget && (
        <div
          className="supplier-modal-overlay"
          onClick={closeDeleteModal}
        >
          <section
            className="supplier-modal supplier-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-supplier-title"
            aria-describedby="delete-supplier-description"
            onClick={(event) =>
              event.stopPropagation()
            }
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                closeDeleteModal()
              }
            }}
          >

            <div className="supplier-modal-header">
              <div>
                <h2 id="delete-supplier-title">
                  Hapus Supplier
                </h2>

                <p>
                  Konfirmasi penghapusan data.
                </p>
              </div>

              <button
                type="button"
                className="supplier-modal-close"
                onClick={closeDeleteModal}
                disabled={deleting}
                aria-label="Tutup konfirmasi"
              >
                <X size={22} />
              </button>
            </div>

            <div className="supplier-modal-body">

              {deleteError && (
                <div
                  className="suppliers-error"
                  role="alert"
                >
                  {deleteError}
                </div>
              )}

              <div className="supplier-delete-warning">
                <AlertTriangle size={24} />

                <div id="delete-supplier-description">
                  <strong>
                    Hapus {deleteTarget.nama_supplier}?
                  </strong>

                  <p>
                    Data supplier yang dihapus
                    tidak dapat dikembalikan.
                    Supplier yang memiliki riwayat
                    penerimaan barang tidak dapat
                    dihapus.
                  </p>
                </div>
              </div>

            </div>

            <div className="supplier-modal-footer">

              <button
                type="button"
                className="supplier-secondary"
                onClick={closeDeleteModal}
                disabled={deleting}
                autoFocus
              >
                Batal
              </button>

              <button
                type="button"
                className="supplier-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Trash2 size={17} />

                {deleting
                  ? 'Menghapus...'
                  : 'Hapus Supplier'}
              </button>

            </div>

          </section>
        </div>
      )}

    </div>
  )
}