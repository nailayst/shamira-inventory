// Menentukan status persediaan
export function getStockStatus(stok, stokMinimum) {
  if (stok === 0) {
    return 'Habis'
  }

  if (stok <= stokMinimum) {
    return 'Menipis'
  }

  return 'Aman'
}

// Format mata uang Rupiah
export function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

// Format angka Indonesia
export function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(value)
}