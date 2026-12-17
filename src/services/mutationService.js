
import { supabase } from '../lib/supabase'


// =============================================
// GET ALL STOCK MUTATIONS
// =============================================

export async function getMutations() {
  const { data, error } = await supabase
    .from('mutasi_stok')
    .select(`
      id_mutasi,
      id_produk,
      id_user,
      tanggal_mutasi,
      jenis_mutasi,
      jumlah,
      referensi,
      produk (
        id_produk,
        sku,
        nama_produk,
        satuan (
          nama_satuan
        )
      )
    `)
    .order('tanggal_mutasi', {
      ascending: false,
    })
    .order('id_mutasi', {
      ascending: false,
    })

  if (error) {
    throw error
  }

  return data || []
}
