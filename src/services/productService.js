import { supabase } from '../lib/supabase'

// ========================================
// PRODUK
// ========================================

export async function getProducts() {
  const { data, error } = await supabase
    .from('produk')
    .select(`
      *,
      kategori (nama_kategori),
      satuan (nama_satuan)
    `)
    .order('nama_produk', { ascending: true })

  if (error) throw error

  return data
}

function productPayload(product) {
  return {
    sku: product.sku.trim().toUpperCase(),
    nama_produk: product.nama_produk.trim(),
    id_kategori: Number(product.id_kategori),
    id_satuan: Number(product.id_satuan),
    harga_beli: Number(product.harga_beli),
    stok_minimum: Number(product.stok_minimum),
  }
}

export async function createProduct(product) {
  const { data, error } = await supabase
    .from('produk')
    .insert(productPayload(product))
    .select()
    .single()

  if (error) throw error

  return data
}

export async function updateProduct(id, product) {
  const { data, error } = await supabase
    .from('produk')
    .update(productPayload(product))
    .eq('id_produk', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteProduct(id) {
  return deleteRecord('produk', 'id_produk', id)
}

// ========================================
// KATEGORI
// ========================================

export async function getCategories() {
  const { data, error } = await supabase
    .from('kategori')
    .select('*')
    .order('nama_kategori', { ascending: true })

  if (error) throw error

  return data
}

export async function createCategory(namaKategori) {
  const { data, error } = await supabase
    .from('kategori')
    .insert({
      nama_kategori: namaKategori.trim(),
    })
    .select()
    .single()

  if (error) throw error

  return data
}

export async function updateCategory(id, namaKategori) {
  const { data, error } = await supabase
    .from('kategori')
    .update({
      nama_kategori: namaKategori.trim(),
    })
    .eq('id_kategori', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteCategory(id) {
  return deleteRecord('kategori', 'id_kategori', id)
}

// ========================================
// SATUAN
// ========================================

export async function getUnits() {
  const { data, error } = await supabase
    .from('satuan')
    .select('*')
    .order('nama_satuan', { ascending: true })

  if (error) throw error

  return data
}

export async function createUnit(namaSatuan) {
  const { data, error } = await supabase
    .from('satuan')
    .insert({
      nama_satuan: namaSatuan.trim(),
    })
    .select()
    .single()

  if (error) throw error

  return data
}

export async function updateUnit(id, namaSatuan) {
  const { data, error } = await supabase
    .from('satuan')
    .update({
      nama_satuan: namaSatuan.trim(),
    })
    .eq('id_satuan', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteUnit(id) {
  return deleteRecord('satuan', 'id_satuan', id)
}

// ========================================
// DELETE HELPER
// ========================================

async function deleteRecord(table, idKey, id) {
  const { data, error } = await supabase
    .from(table)
    .delete()
    .eq(idKey, id)
    .select(idKey)

  if (error) throw error

  if (!data || data.length === 0) {
    throw new Error(
      'Data tidak dapat dihapus. Periksa izin akses atau kondisi data.'
    )
  }

  return data[0]
}