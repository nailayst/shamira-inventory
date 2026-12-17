
import { supabase } from '../lib/supabase'


// =============================================
// GET ALL OUTGOINGS
// =============================================

export async function getOutgoings() {
  const mutations = []
  const pageSize = 500

  let from = 0

  // Ambil seluruh mutasi barang keluar

  while (true) {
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
      .eq('jenis_mutasi', 'Barang Keluar')
      .order('tanggal_mutasi', {
        ascending: false,
      })
      .order('id_mutasi', {
        ascending: false,
      })
      .range(from, from + pageSize - 1)

    if (error) throw error

    mutations.push(...(data || []))

    if (!data || data.length < pageSize) {
      break
    }

    from += pageSize
  }


  // Kelompokkan mutasi berdasarkan referensi POS

  const grouped = new Map()

  mutations.forEach((item) => {
    const reference = item.referensi

    if (!grouped.has(reference)) {
      grouped.set(reference, {
        referensi: reference,
        tanggal_mutasi: item.tanggal_mutasi,
        id_user: item.id_user,
        details: [],
        total_jumlah: 0,
        total_produk: 0,
      })
    }

    const outgoing = grouped.get(reference)

    const quantity = Math.abs(
      Number(item.jumlah)
    )

    outgoing.details.push({
      id_mutasi: item.id_mutasi,
      id_produk: item.id_produk,
      jumlah: quantity,
      produk: item.produk,
    })

    outgoing.total_jumlah += quantity
  })


  // Hitung jumlah jenis produk setiap transaksi

  return Array.from(grouped.values()).map(
    (outgoing) => ({
      ...outgoing,
      total_produk: new Set(
        outgoing.details.map(
          (item) => item.id_produk
        )
      ).size,
    })
  )
}


// =============================================
// GET PRODUCTS FOR OUTGOING
// =============================================

export async function getOutgoingProducts() {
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
    .gt('stok', 0)
    .order('nama_produk', {
      ascending: true,
    })

  if (error) throw error

  return data || []
}


// =============================================
// CREATE OUTGOING
// =============================================

export async function createOutgoing({
  referensi,
  details,
}) {
  const { data, error } = await supabase.rpc(
    'create_barang_keluar',
    {
      p_referensi: referensi.trim().toUpperCase(),

      p_details: details.map((item) => ({
        id_produk: Number(item.id_produk),
        jumlah: Number(item.jumlah),
      })),
    }
  )

  if (error) throw error

  return data
}
