
import { supabase } from '../lib/supabase'

import {
  getStockAvailability,
} from './stockAvailabilityService'


// =============================================
// GET STOCK MONITORING DATA
// =============================================

async function getMonitoringProducts() {

  const { data, error } = await supabase
    .from('produk')
    .select(`
      id_produk,
      sku,
      nama_produk,
      stok,
      stok_minimum
    `)
    .order('nama_produk', {
      ascending: true,
    })

  if (error) throw error

  return (data || []).map((product) => ({

    ...product,

    status_stok:
      product.stok === 0
        ? 'Habis'
        : product.stok <= product.stok_minimum
          ? 'Menipis'
          : 'Aman',

  }))
}


// =============================================
// GET PENDING RESTOCK REQUESTS
// =============================================

async function getPendingRestocks() {

  const { data, error } = await supabase
    .from('pengajuan_restock')
    .select(`
      id_pengajuan,
      tanggal_pengajuan,
      status_pengajuan,
      detail_restock (
        id_detail_restock,
        id_produk,
        jumlah_pengajuan,
        produk (
          id_produk,
          sku,
          nama_produk
        )
      )
    `)
    .eq('status_pengajuan', 'Menunggu')
    .order('tanggal_pengajuan', {
      ascending: false,
    })
    .order('id_pengajuan', {
      ascending: false,
    })

  if (error) throw error

  return data || []
}


// =============================================
// CALCULATE STOCK SUMMARY
// =============================================

function calculateStockSummary(products) {

  return {

    totalProducts: products.length,

    totalStock: products.reduce(
      (total, product) =>
        total + Number(product.stok || 0),
      0
    ),

    safeStock: products.filter(
      (product) =>
        product.status_stok === 'Aman'
    ).length,

    lowStock: products.filter(
      (product) =>
        product.status_stok === 'Menipis'
    ).length,

    emptyStock: products.filter(
      (product) =>
        product.status_stok === 'Habis'
    ).length,

  }
}


// =============================================
// GET PRODUCTS REQUIRING ATTENTION
// =============================================

function getAttentionProducts(products) {

  const priority = {
    Habis: 0,
    Menipis: 1,
  }

  return products
    .filter(
      (product) =>
        product.status_stok === 'Menipis' ||
        product.status_stok === 'Habis'
    )
    .sort((a, b) => {

      const statusDifference =
        priority[a.status_stok] -
        priority[b.status_stok]

      if (statusDifference !== 0) {
        return statusDifference
      }

      return a.stok - b.stok

    })
}


// =============================================
// GET DASHBOARD DATA BY ROLE
// =============================================

export async function getDashboardData(role) {

  const allowedRoles = [
    'Staf Gudang',
    'Owner',
    'Staf Penjualan',
  ]

  if (!allowedRoles.includes(role)) {
    throw new Error(
      'Role pengguna tidak valid.'
    )
  }


  let products = []
  let pendingRestocks = []


  // STAF GUDANG

  if (role === 'Staf Gudang') {

    products = await getMonitoringProducts()

  }


  // OWNER

  if (role === 'Owner') {

    const [stockData, restockData] =
      await Promise.all([

        getStockAvailability(),

        getPendingRestocks(),

      ])

    products = stockData

    pendingRestocks = restockData

  }


  // STAF PENJUALAN

  if (role === 'Staf Penjualan') {

    products = await getStockAvailability()

  }


  // SUMMARY

  const summary = calculateStockSummary(
    products
  )


  return {

    summary: {

      ...summary,

      pendingRestocks: pendingRestocks.length,

    },

    products,

    attentionProducts:
      getAttentionProducts(products),

    pendingRestocks,

  }
}
