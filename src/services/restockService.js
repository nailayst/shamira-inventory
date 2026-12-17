
import { supabase } from '../lib/supabase'


// =============================================
// GET ALL RESTOCK REQUESTS
// =============================================

export async function getRestockRequests() {
  const { data, error } = await supabase
    .from('pengajuan_restock')
    .select(`
      id_pengajuan,
      id_user,
      tanggal_pengajuan,
      status_pengajuan,
      id_owner,
      catatan_keputusan,
      detail_restock (
        id_detail_restock,
        id_produk,
        jumlah_pengajuan,
        produk (
          id_produk,
          sku,
          nama_produk,
          stok,
          stok_minimum,
          satuan (
            nama_satuan
          )
        )
      )
    `)
    .order('tanggal_pengajuan', { ascending: false })
    .order('id_pengajuan', { ascending: false })

  if (error) throw error

  return data || []
}


// =============================================
// GET PRODUCTS FOR RESTOCK
// =============================================

export async function getRestockProducts() {
  const { data, error } = await supabase
    .from('produk')
    .select(`
      id_produk,
      sku,
      nama_produk,
      stok,
      stok_minimum,
      kategori (
        nama_kategori
      ),
      satuan (
        nama_satuan
      )
    `)
    .order('nama_produk', { ascending: true })

  if (error) throw error

  return data || []
}


// =============================================
// CREATE RESTOCK REQUEST
// =============================================

export async function createRestockRequest({
  tanggal_pengajuan,
  details
}) {
  const { data, error } = await supabase.rpc(
    'create_pengajuan_restock',
    {
      p_tanggal_pengajuan: tanggal_pengajuan,

      p_details: details.map((item) => ({
        id_produk: Number(item.id_produk),
        jumlah_pengajuan: Number(item.jumlah_pengajuan)
      }))
    }
  )

  if (error) throw error

  return data
}


// =============================================
// APPROVE OR REJECT RESTOCK REQUEST
// =============================================

export async function decideRestockRequest({
  id_pengajuan,
  status_pengajuan,
  catatan_keputusan
}) {
  const { data, error } = await supabase.rpc(
    'decide_pengajuan_restock',
    {
      p_id_pengajuan: Number(id_pengajuan),

      p_status_pengajuan: status_pengajuan,

      p_catatan_keputusan:
        catatan_keputusan?.trim() || null
    }
  )

  if (error) throw error

  return data
}
