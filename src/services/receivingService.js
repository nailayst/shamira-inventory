import { supabase } from '../lib/supabase'


// =============================================
// GET ALL RECEIVINGS
// =============================================

export async function getReceivings() {
  const { data, error } = await supabase
    .from('penerimaan')
    .select(`
      id_penerimaan,
      tanggal_penerimaan,
      id_supplier,
      id_user,
      supplier (
        id_supplier,
        nama_supplier
      ),
      detail_penerimaan (
        id_detail_penerimaan,
        id_produk,
        jumlah,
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
    .order('tanggal_penerimaan', {
      ascending: false,
    })
    .order('id_penerimaan', {
      ascending: false,
    })

  if (error) throw error

  return data || []
}


// =============================================
// GET SUPPLIERS FOR RECEIVING
// =============================================

export async function getReceivingSuppliers() {
  const { data, error } = await supabase
    .from('supplier')
    .select(`
      id_supplier,
      nama_supplier
    `)
    .order('nama_supplier', {
      ascending: true,
    })

  if (error) throw error

  return data || []
}


// =============================================
// GET PRODUCTS FOR RECEIVING
// =============================================

export async function getReceivingProducts() {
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
// CREATE RECEIVING
// =============================================

export async function createReceiving({
  id_supplier,
  tanggal_penerimaan,
  details,
}) {
  const { data, error } = await supabase.rpc(
    'create_penerimaan',
    {
      p_id_supplier: Number(id_supplier),
      p_tanggal_penerimaan: tanggal_penerimaan,
      p_details: details.map((item) => ({
        id_produk: Number(item.id_produk),
        jumlah: Number(item.jumlah),
      })),
    }
  )

  if (error) throw error

  return data
}