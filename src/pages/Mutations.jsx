
import { useEffect, useState } from 'react'

import {
  Search,
  RefreshCw,
  PackagePlus,
  PackageMinus,
  ArrowLeftRight,
} from 'lucide-react'

import {
  getMutations,
} from '../services/mutationService'

import '../styles/receivings.css'
import '../styles/mutations.css'

// =============================================
// HELPERS
// =============================================

function formatDate(date) {
  return new Date(date).toLocaleDateString(
    'id-ID',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }
  )
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString(
    'id-ID',
    {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Jakarta',
    }
  )
}

function getDateKey(date) {
  const parts = new Intl.DateTimeFormat(
    'en-GB',
    {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'Asia/Jakarta',
    }
  ).formatToParts(new Date(date))

  const year = parts.find(
    (part) => part.type === 'year'
  ).value

  const month = parts.find(
    (part) => part.type === 'month'
  ).value

  const day = parts.find(
    (part) => part.type === 'day'
  ).value

  return `${year}-${month}-${day}`
}

function formatNumber(number) {
  return Number(number).toLocaleString('id-ID')
}

function formatQuantity(number) {
  const value = Number(number)

  return value > 0
    ? `+${formatNumber(value)}`
    : formatNumber(value)
}

function getMutationClass(type) {
  switch (type) {
    case 'Barang Masuk':
      return 'mutation-in'

    case 'Barang Keluar':
      return 'mutation-out'

    case 'Penyesuaian':
      return 'mutation-adjustment'

    default:
      return 'mutation-neutral'
  }
}


// =============================================
// COMPONENT
// =============================================

export default function Mutations() {
  const [mutations, setMutations] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')


  // =============================================
  // LOAD DATA
  // =============================================

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const data = await getMutations()

      setMutations(data)

    } catch (err) {
      console.error(err)

      setError(
        err.message ||
        'Gagal memuat riwayat mutasi stok.'
      )

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])


  // =============================================
  // SUMMARY CALCULATIONS
  // =============================================

  const totalIncoming = mutations.filter(
    (item) =>
      item.jenis_mutasi === 'Barang Masuk'
  ).length

  const totalOutgoing = mutations.filter(
    (item) =>
      item.jenis_mutasi === 'Barang Keluar'
  ).length

  const totalAdjustments = mutations.filter(
    (item) =>
      item.jenis_mutasi === 'Penyesuaian'
  ).length


  // =============================================
  // SEARCH AND FILTER
  // =============================================

  const filteredMutations = mutations.filter(
    (item) => {
      const keyword = search.trim().toLowerCase()

      const productName = (
        item.produk?.nama_produk || ''
      ).toLowerCase()

      const sku = (
        item.produk?.sku || ''
      ).toLowerCase()

      const reference = (
        item.referensi || ''
      ).toLowerCase()

      const matchesSearch =
        productName.includes(keyword) ||
        sku.includes(keyword) ||
        reference.includes(keyword)

      const matchesType =
        !typeFilter ||
        item.jenis_mutasi === typeFilter

      const matchesDate =
        !dateFilter ||
        getDateKey(item.tanggal_mutasi) === dateFilter

      return (
        matchesSearch &&
        matchesType &&
        matchesDate
      )
    }
  )


  // =============================================
  // PAGE
  // =============================================

  return (
    <div className="receivings-page mutations-page">

      {/* PAGE HEADER */}

      <div className="receivings-header">

        <div>
          <h1>Riwayat Mutasi</h1>

          <p>
            Pantau seluruh riwayat perubahan
            stok produk.
          </p>
        </div>

      </div>


      {/* SUMMARY CARDS */}

      <div className="receivings-summary mutations-summary">

        {/* BARANG MASUK */}

        <div className="receiving-stat-card">

          <div className="receiving-stat-icon green">
            <PackagePlus size={24} />
          </div>

          <div>
            <p>Barang Masuk</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalIncoming)}
            </h2>

            <span>Catatan mutasi</span>
          </div>

        </div>


        {/* BARANG KELUAR */}

        <div className="receiving-stat-card">

          <div className="receiving-stat-icon red">
            <PackageMinus size={24} />
          </div>

          <div>
            <p>Barang Keluar</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalOutgoing)}
            </h2>

            <span>Catatan mutasi</span>
          </div>

        </div>


        {/* PENYESUAIAN */}

        <div className="receiving-stat-card">

          <div className="receiving-stat-icon orange">
            <ArrowLeftRight size={24} />
          </div>

          <div>
            <p>Penyesuaian</p>

            <h2>
              {loading || error
                ? '—'
                : formatNumber(totalAdjustments)}
            </h2>

            <span>Catatan mutasi</span>
          </div>

        </div>

      </div>


      {/* ERROR MESSAGE */}

      {error && (
        <div
          className="products-error"
          role="alert"
        >
          {error}
        </div>
      )}


      {/* MAIN TABLE CARD */}

      <div className="receivings-table-card">

        {/* TOOLBAR */}

        <div className="receivings-toolbar mutations-toolbar">

          {/* SEARCH */}

          <div className="receivings-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Cari produk, SKU, referensi..."
              aria-label="Cari riwayat mutasi"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>


          {/* FILTER JENIS MUTASI */}

          <select
            className="receivings-filter"
            aria-label="Filter jenis mutasi"
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value)
            }
          >

            <option value="">
              Semua Jenis
            </option>

            <option value="Barang Masuk">
              Barang Masuk
            </option>

            <option value="Barang Keluar">
              Barang Keluar
            </option>

            <option value="Penyesuaian">
              Penyesuaian
            </option>

          </select>


          {/* FILTER TANGGAL */}

          <input
            type="date"
            className="receivings-filter"
            aria-label="Filter tanggal mutasi"
            value={dateFilter}
            onChange={(event) =>
              setDateFilter(event.target.value)
            }
          />


          {/* RESET TANGGAL */}

          <button
            type="button"
            className="product-refresh"
            onClick={() => setDateFilter('')}
          >
            Reset Tanggal
          </button>


          {/* REFRESH */}

          <button
            type="button"
            className="product-refresh"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>


        {/* TABLE */}

        <div className="receivings-table-wrapper">

          <table className="receivings-table mutations-table">

            <thead>
              <tr>
                <th>No.</th>
                <th>Tanggal</th>
                <th>Produk</th>
                <th>Jenis Mutasi</th>
                <th>Jumlah</th>
                <th>Referensi</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan={6}
                    className="receivings-empty"
                  >
                    Memuat riwayat mutasi...
                  </td>
                </tr>

              ) : error ? (

                <tr>
                  <td
                    colSpan={6}
                    className="receivings-empty"
                  >
                    Data gagal dimuat.
                  </td>
                </tr>

              ) : filteredMutations.length === 0 ? (

                <tr>
                  <td
                    colSpan={6}
                    className="receivings-empty"
                  >
                    {search || typeFilter || dateFilter
                      ? 'Riwayat mutasi tidak ditemukan.'
                      : 'Belum ada riwayat mutasi stok.'}
                  </td>
                </tr>

              ) : (

                filteredMutations.map((item, index) => (

                  <tr key={item.id_mutasi}>

                    {/* NOMOR */}

                    <td>{index + 1}</td>


                    {/* TANGGAL DAN WAKTU */}

                    <td>

                      <div className="mutation-date-info">

                        <strong>
                          {formatDate(item.tanggal_mutasi)}
                        </strong>

                        <span>
                          {formatTime(item.tanggal_mutasi)} WIB
                        </span>

                      </div>

                    </td>


                    {/* PRODUK */}

                    <td>

                      <div className="mutation-product-info">

                        <strong>
                          {item.produk?.nama_produk || '—'}
                        </strong>

                        <span>
                          {item.produk?.sku || '—'}
                        </span>

                      </div>

                    </td>


                    {/* JENIS MUTASI */}

                    <td>

                      <span
                        className={
                          `mutation-type ${
                            getMutationClass(
                              item.jenis_mutasi
                            )
                          }`
                        }
                      >
                        {item.jenis_mutasi}
                      </span>

                    </td>


                    {/* JUMLAH */}

                    <td>

                      <div className="mutation-quantity-info">

                        <strong
                          className={
                            Number(item.jumlah) > 0
                              ? 'mutation-positive'
                              : Number(item.jumlah) < 0
                                ? 'mutation-negative'
                                : 'mutation-neutral'
                          }
                        >
                          {formatQuantity(item.jumlah)}
                        </strong>

                        <span>
                          {item.produk?.satuan?.nama_satuan || '—'}
                        </span>

                      </div>

                    </td>


                    {/* REFERENSI */}

                    <td>

                      <span className="mutation-reference">
                        {item.referensi || '—'}
                      </span>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>


        {/* TABLE FOOTER */}

        <div className="receivings-table-footer">
          Menampilkan {filteredMutations.length} dari{' '}
          {mutations.length} catatan mutasi
        </div>

      </div>

    </div>
  )
}
