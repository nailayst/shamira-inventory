import { useState } from 'react'
import {
  X,
  Plus,
  Pencil,
  Save,
  Trash2,
} from 'lucide-react'

import {
  createCategory,
  updateCategory,
  deleteCategory,
  createUnit,
  updateUnit,
  deleteUnit,
} from '../services/productService'

export default function MasterDataModal({
  type,
  items,
  onClose,
  onSuccess,
}) {
  const isCategory = type === 'kategori'
  const label = isCategory ? 'Kategori' : 'Satuan'

  const idKey = isCategory
    ? 'id_kategori'
    : 'id_satuan'

  const nameKey = isCategory
    ? 'nama_kategori'
    : 'nama_satuan'

  const [name, setName] = useState('')
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function resetForm() {
    setName('')
    setEditId(null)
    setError('')
  }

  function handleEdit(item) {
    setEditId(item[idKey])
    setName(item[nameKey])
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    const cleanName = name.trim()

    if (!cleanName) {
      setError(
        `Nama ${label.toLowerCase()} wajib diisi.`
      )
      return
    }

    const duplicate = items.some(
      (item) =>
        item[idKey] !== editId &&
        item[nameKey].toLowerCase() ===
          cleanName.toLowerCase()
    )

    if (duplicate) {
      setError(`${label} sudah tersedia.`)
      return
    }

    setSaving(true)

    try {
      if (editId !== null) {
        if (isCategory) {
          await updateCategory(editId, cleanName)
        } else {
          await updateUnit(editId, cleanName)
        }
      } else {
        if (isCategory) {
          await createCategory(cleanName)
        } else {
          await createUnit(cleanName)
        }
      }

      setSuccess(
        editId !== null
          ? `${label} berhasil diperbarui.`
          : `${label} berhasil ditambahkan.`
      )

      resetForm()
      await onSuccess()
    } catch (err) {
      console.error(err)

      setError(
        err.code === '23505'
          ? `${label} sudah tersedia.`
          : err.message ||
            `Gagal menyimpan ${label.toLowerCase()}.`
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    if (saving) return

    setError('')
    setSuccess('')

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus ${label.toLowerCase()} "${item[nameKey]}"?`
    )

    if (!confirmed) return

    setSaving(true)

    try {
      if (isCategory) {
        await deleteCategory(item[idKey])
      } else {
        await deleteUnit(item[idKey])
      }

      if (editId === item[idKey]) {
        resetForm()
      }

      setSuccess(`${label} berhasil dihapus.`)

      await onSuccess()
    } catch (err) {
      console.error(err)

      if (err.code === '23503') {
        setError(
          `${label} tidak dapat dihapus karena masih digunakan oleh produk.`
        )
      } else if (err.code === '42501') {
        setError(
          `Anda tidak memiliki izin menghapus ${label.toLowerCase()}.`
        )
      } else {
        setError(
          err.message ||
            `Gagal menghapus ${label.toLowerCase()}.`
        )
      }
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
        className="product-modal master-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="master-modal-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !saving) {
            onClose()
          }
        }}
      >
        <div className="product-modal-header">
          <div>
            <h2 id="master-modal-title">
              Kelola {label}
            </h2>

            <p>
              Tambah, perbarui, dan hapus data{' '}
              {label.toLowerCase()} produk.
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

        <div className="product-modal-body">
          {error && (
            <div
              className="products-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              className="products-success"
              role="status"
            >
              {success}
            </div>
          )}

          <form
            className="master-form"
            onSubmit={handleSubmit}
          >
            <div className="product-form-group">
              <label htmlFor="master-name">
                Nama {label}
              </label>

              <input
                id="master-name"
                value={name}
                placeholder={
                  isCategory
                    ? 'Contoh: Atasan'
                    : 'Contoh: Pcs'
                }
                onChange={(event) => {
                  setName(event.target.value)
                  setError('')
                  setSuccess('')
                }}
                disabled={saving}
                autoFocus
                required
              />
            </div>

            <div className="master-form-actions">
              {editId !== null && (
                <button
                  type="button"
                  className="product-refresh"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Batal
                </button>
              )}

              <button
                type="submit"
                className="product-primary"
                disabled={saving}
              >
                {editId !== null
                  ? <Save size={17} />
                  : <Plus size={17} />
                }

                {saving
                  ? 'Memproses...'
                  : editId !== null
                    ? 'Simpan'
                    : 'Tambah'
                }
              </button>
            </div>
          </form>

          <div className="master-list">
            <h3>Daftar {label}</h3>

            {items.length === 0 ? (
              <p className="master-empty">
                Belum ada {label.toLowerCase()}.
              </p>
            ) : (
              items.map((item) => (
                <div
                  className="master-list-item"
                  key={item[idKey]}
                >
                  <span>{item[nameKey]}</span>

                  <div className="product-row-actions">
                    <button
                      type="button"
                      className="product-edit"
                      onClick={() => handleEdit(item)}
                      disabled={saving}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="product-delete"
                      onClick={() => handleDelete(item)}
                      disabled={saving}
                      aria-label={`Hapus ${item[nameKey]}`}
                    >
                      <Trash2 size={15} />
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="product-modal-footer">
          <button
            type="button"
            className="product-refresh"
            onClick={onClose}
            disabled={saving}
          >
            Tutup
          </button>
        </div>
      </section>
    </div>
  )
}