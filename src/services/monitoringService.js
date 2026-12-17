
import { supabase } from '../lib/supabase'


// =============================================
// GET STOCK MONITORING
// =============================================

export async function getStockMonitoring() {
  const { data, error } = await supabase
    .from('produk')
    .select(`
      id_produk,
      id_kategori,
      id_satuan,
      sku,
      nama_produk,
      stok,
      stok_minimum,
      kategori (
        id_kategori,
        nama_kategori
      ),
      satuan (
        id_satuan,
        nama_satuan
      )
    `)
    .order('nama_produk', {
      ascending: true,
    })

  if (error) {
    throw error
  }

  return data || []
}


// =============================================
// GET MONITORING CATEGORIES
// =============================================

export async function getMonitoringCategories() {
  const { data, error } = await supabase
    .from('kategori')
    .select(`
      id_kategori,
      nama_kategori
    `)
    .order('nama_kategori', {
      ascending: true,
    })

  if (error) {
    throw error
  }

  return data || []
}


// =============================================
// GET STOCK STATUS
// =============================================

export function getStockStatus(stok, stokMinimum) {
  const currentStock = Number(stok)
  const minimumStock = Number(stokMinimum)

  if (currentStock === 0) {
    return 'Habis'
  }

  if (currentStock <= minimumStock) {
    return 'Menipis'
  }

  return 'Aman'
}
