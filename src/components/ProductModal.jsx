import { useState } from 'react'
import { X, Save, Info } from 'lucide-react'
import {
  createProduct,
  updateProduct,
} from '../services/productService'

export default function ProductModal({
  product,
  categories,
  units,
  onClose,
  onSuccess,
}) {
  const isEdit = Boolean(product)

  const [form, setForm] = useState({
    sku: product?.sku ?? product?.SKU ?? '',
    nama_produk: product?.nama_produk ?? '',
    id_kategori: product?.id_kategori ?? '',
    id_satuan: product?.id_satuan ?? '',
    harga_beli: String(product?.harga_beli ?? ''),
    stok_minimum: String(product?.stok_minimum ?? '0'),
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

  function handlePriceChange(event) {
    const value = event.target.value.replace(/\D/g, '')

    setForm((previous) => ({
      ...previous,
      harga_beli: value,
    }))

    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')

    if (
      !form.sku.trim() ||
      !form.nama_produk.trim() ||
      !form.id_kategori ||
      !form.id_satuan ||
      form.harga_beli === '' ||
      form.stok_minimum === ''
    ) {
      setError('Seluruh informasi produk wajib diisi.')
      return
    }

    if (
      !Number.isSafeInteger(Number(form.harga_beli)) ||
      Number(form.harga_beli) < 0 ||
      !Number.isSafeInteger(Number(form.stok_minimum)) ||
      Number(form.stok_minimum) < 0
    ) {
      setError('Harga beli dan stok minimum harus berupa bilangan bulat nonnegatif.')
      return
    }

    setSaving(true)

    try {
      if (isEdit) {
        await updateProduct(product.id_produk, form)
      } else {
        await createProduct(form)
      }

      onSuccess(
        isEdit
          ? 'Produk berhasil diperbarui.'
          : 'Produk berhasil ditambahkan.'
      )
    } catch (err) {
      console.error(err)

      if (err.code === '23505') {
        setError('SKU sudah digunakan oleh produk lain.')
      } else if (err.code === '42501') {
        setError('Anda tidak memiliki izin menyimpan produk.')
      } else {
        setError(
          err.message || 'Gagal menyimpan data produk.'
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
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !saving) {
            onClose()
          }
        }}
      >
        <div className="product-modal-header">
          <div>
            <h2 id="product-modal-title">
              {isEdit ? 'Edit Produk' : 'Tambah Produk'}
            </h2>

            <p>
              {isEdit
                ? 'Perbarui informasi produk inventaris.'
                : 'Lengkapi informasi produk inventaris.'}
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
          <div className="product-modal-body">

            {error && (
              <div className="products-error" role="alert">
                {error}
              </div>
            )}

            <div className="product-form-grid">

              <div className="product-form-group">
                <label htmlFor="sku">SKU *</label>

                <input
                  id="sku"
                  name="sku"
                  placeholder="Contoh: SHM-001"
                  value={form.sku}
                  onChange={handleChange}
                  disabled={saving}
                  autoFocus
                  required
                />
              </div>

              <div className="product-form-group">
                <label htmlFor="nama_produk">
                  Nama Produk *
                </label>

                <input
                  id="nama_produk"
                  name="nama_produk"
                  placeholder="Masukkan nama produk"
                  value={form.nama_produk}
                  onChange={handleChange}
                  disabled={saving}
                  required
                />
              </div>

              <div className="product-form-group">
                <label htmlFor="id_kategori">
                  Kategori *
                </label>

                <select
                  id="id_kategori"
                  name="id_kategori"
                  value={form.id_kategori}
                  onChange={handleChange}
                  disabled={saving}
                  required
                >
                  <option value="">Pilih kategori</option>

                  {categories.map((item) => (
                    <option
                      key={item.id_kategori}
                      value={item.id_kategori}
                    >
                      {item.nama_kategori}
                    </option>
                  ))}
                </select>
              </div>

              <div className="product-form-group">
                <label htmlFor="id_satuan">
                  Satuan *
                </label>

                <select
                  id="id_satuan"
                  name="id_satuan"
                  value={form.id_satuan}
                  onChange={handleChange}
                  disabled={saving}
                  required
                >
                  <option value="">Pilih satuan</option>

                  {units.map((item) => (
                    <option
                      key={item.id_satuan}
                      value={item.id_satuan}
                    >
                      {item.nama_satuan}
                    </option>
                  ))}
                </select>
              </div>

              <div className="product-form-group">
                <label htmlFor="harga_beli">
                  Harga Beli (Rp) *
                </label>

                <input
                  id="harga_beli"
                  name="harga_beli"
                  type="text"
                  inputMode="numeric"
                  placeholder="Contoh: 150.000"
                  value={
                    form.harga_beli === ''
                      ? ''
                      : Number(
                          form.harga_beli
                        ).toLocaleString('id-ID')
                  }
                  onChange={handlePriceChange}
                  disabled={saving}
                  required
                />
              </div>

              <div className="product-form-group">
                <label htmlFor="stok_minimum">
                  Stok Minimum *
                </label>

                <input
                  id="stok_minimum"
                  name="stok_minimum"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stok_minimum}
                  onChange={handleChange}
                  disabled={saving}
                  required
                />
              </div>

            </div>

            <div className="product-form-info">
              <Info size={20} />

              <div>
                <strong>
                  {isEdit
                    ? `Stok saat ini: ${product.stok}`
                    : 'Informasi stok awal'}
                </strong>

                <p>
                  {isEdit
                    ? 'Stok tidak dapat diubah langsung melalui form edit produk.'
                    : 'Stok awal otomatis 0. Penambahan stok dilakukan melalui menu Penerimaan Barang.'}
                </p>
              </div>
            </div>

          </div>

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
                categories.length === 0 ||
                units.length === 0
              }
            >
              <Save size={17} />

              {saving
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Perubahan'
                  : 'Simpan Produk'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}