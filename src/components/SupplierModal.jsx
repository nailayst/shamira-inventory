import { useState } from 'react'
import { X, Save } from 'lucide-react'

import {
  createSupplier,
  updateSupplier,
} from '../services/supplierService'

export default function SupplierModal({
  supplier,
  onClose,
  onSuccess,
}) {
  const isEdit = Boolean(supplier)

  const [form, setForm] = useState({
    nama_supplier: supplier?.nama_supplier ?? '',
    informasi_supplier:
      supplier?.informasi_supplier ?? '',
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')

    if (!form.nama_supplier.trim()) {
      setError('Nama supplier wajib diisi.')
      return
    }

    if (!form.informasi_supplier.trim()) {
      setError('Informasi supplier wajib diisi.')
      return
    }

    setSaving(true)

    try {
      if (isEdit) {
        await updateSupplier(
          supplier.id_supplier,
          form
        )
      } else {
        await createSupplier(form)
      }

      onSuccess(
        isEdit
          ? 'Supplier berhasil diperbarui.'
          : 'Supplier berhasil ditambahkan.'
      )
    } catch (err) {
      console.error(err)

      if (err.code === '23505') {
        setError('Data supplier sudah tersedia.')
      } else if (err.code === '42501') {
        setError(
          'Anda tidak memiliki izin menyimpan supplier.'
        )
      } else {
        setError(
          err.message ||
          'Gagal menyimpan data supplier.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="supplier-modal-overlay"
      onClick={() => !saving && onClose()}
    >
      <section
        className="supplier-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="supplier-modal-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !saving) {
            onClose()
          }
        }}
      >
        <div className="supplier-modal-header">
          <div>
            <h2 id="supplier-modal-title">
              {isEdit
                ? 'Edit Supplier'
                : 'Tambah Supplier'}
            </h2>

            <p>
              {isEdit
                ? 'Perbarui informasi supplier.'
                : 'Lengkapi informasi supplier.'}
            </p>
          </div>

          <button
            type="button"
            className="supplier-modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup modal"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="supplier-modal-body">

            {error && (
              <div
                className="suppliers-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="supplier-form-group">
              <label htmlFor="nama_supplier">
                Nama Supplier *
              </label>

              <input
                id="nama_supplier"
                name="nama_supplier"
                placeholder="Masukkan nama supplier"
                value={form.nama_supplier}
                onChange={handleChange}
                disabled={saving}
                autoFocus
                required
              />
            </div>

            <div className="supplier-form-group">
              <label htmlFor="informasi_supplier">
                Informasi Supplier *
              </label>

              <textarea
                id="informasi_supplier"
                name="informasi_supplier"
                placeholder="Masukkan alamat, nomor telepon, atau informasi lainnya..."
                value={form.informasi_supplier}
                onChange={handleChange}
                disabled={saving}
                rows={5}
                required
              />

              <small>
                Informasi dapat berupa alamat,
                kontak, atau keterangan supplier.
              </small>
            </div>

          </div>

          <div className="supplier-modal-footer">
            <button
              type="button"
              className="supplier-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Batal
            </button>

            <button
              type="submit"
              className="supplier-primary"
              disabled={saving}
            >
              <Save size={17} />

              {saving
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Perubahan'
                  : 'Simpan Supplier'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}