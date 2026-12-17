
import { supabase } from '../lib/supabase'


// =============================================
// GET ALL STOCK OPNAMES
// =============================================

export async function getStockOpnames() {
  const { data, error } = await supabase
    .from('stok_opname')
    .select(`
      id_opname,
      id_user,
      tanggal_opname,
      detail_stok_opname (
        id_detail_opname,
        id_produk,
        stok_sistem,
        stok_fisik,
        selisih,
        alasan_penyesuaian,
        produk (
          id_produk,
          sku,
          nama_produk,
          satuan (
            nama_satuan
          )
        )
      )
    `)
    .order('tanggal_opname', {
      ascending: false,
    })
    .order('id_opname', {
      ascending: false,
    })

  if (error) throw error

  return data || []
}


// =============================================
// GET PRODUCTS FOR STOCK OPNAME
// =============================================

export async function getStockOpnameProducts() {
  const { data, error } = await supabase
    .from('produk')
    .select(`
      id_produk,
      sku,
      nama_produk,
      stok,
      satuan (
        nama_satuan
      )
    `)
    .order('nama_produk', {
      ascending: true,
    })

  if (error) throw error

  return data || []
}


// =============================================
// CREATE STOCK OPNAME
// =============================================

export async function createStockOpname({
  tanggal_opname,
  details,
}) {
  const { data, error } = await supabase.rpc(
    'create_stok_opname',
    {
      p_tanggal_opname: tanggal_opname,

      p_details: details.map((item) => ({
        id_produk: Number(item.id_produk),

        stok_sistem: Number(item.stok_sistem),

        stok_fisik: Number(item.stok_fisik),

        alasan_penyesuaian:
          item.alasan_penyesuaian?.trim() || null,
      })),
    }
  )

  if (error) throw error

  return data
}
