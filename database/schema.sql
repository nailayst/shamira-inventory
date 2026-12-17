BEGIN;

-- =============================================
-- SHAMIRA DAILY WEAR
-- INVENTORY MANAGEMENT SYSTEM
-- DATABASE SCHEMA
-- =============================================


-- 1. TABEL ROLE

CREATE TABLE public.role (
    id_role INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama_role VARCHAR(50) NOT NULL UNIQUE
);


-- 2. TABEL USER

CREATE TABLE public."user" (
    id_user INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    auth_user_id UUID NOT NULL UNIQUE
        REFERENCES auth.users(id),
    id_role INT NOT NULL
        REFERENCES public.role(id_role),
    nama_user VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE
);


-- 3. TABEL KATEGORI

CREATE TABLE public.kategori (
    id_kategori INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama_kategori VARCHAR(100) NOT NULL UNIQUE
);


-- 4. TABEL SATUAN

CREATE TABLE public.satuan (
    id_satuan INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama_satuan VARCHAR(50) NOT NULL UNIQUE
);


-- 5. TABEL PRODUK

CREATE TABLE public.produk (
    id_produk INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_kategori INT NOT NULL
        REFERENCES public.kategori(id_kategori),
    id_satuan INT NOT NULL
        REFERENCES public.satuan(id_satuan),
    sku VARCHAR(50) NOT NULL UNIQUE,
    nama_produk VARCHAR(150) NOT NULL,
    harga_beli DECIMAL(15,2) NOT NULL
        CHECK (harga_beli >= 0),
    stok INT NOT NULL DEFAULT 0
        CHECK (stok >= 0),
    stok_minimum INT NOT NULL DEFAULT 0
        CHECK (stok_minimum >= 0)
);


-- 6. TABEL SUPPLIER

CREATE TABLE public.supplier (
    id_supplier INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama_supplier VARCHAR(150) NOT NULL,
    informasi_supplier TEXT
);


-- 7. TABEL PENERIMAAN

CREATE TABLE public.penerimaan (
    id_penerimaan INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_supplier INT NOT NULL
        REFERENCES public.supplier(id_supplier),
    id_user INT NOT NULL
        REFERENCES public."user"(id_user),
    tanggal_penerimaan DATE NOT NULL
        DEFAULT CURRENT_DATE
);


-- 8. TABEL DETAIL PENERIMAAN

CREATE TABLE public.detail_penerimaan (
    id_detail_penerimaan INT
        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_penerimaan INT NOT NULL
        REFERENCES public.penerimaan(id_penerimaan),
    id_produk INT NOT NULL
        REFERENCES public.produk(id_produk),
    jumlah INT NOT NULL
        CHECK (jumlah > 0),
    UNIQUE (id_penerimaan, id_produk)
);


-- 9. TABEL STOK OPNAME

CREATE TABLE public.stok_opname (
    id_opname INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_user INT NOT NULL
        REFERENCES public."user"(id_user),
    tanggal_opname DATE NOT NULL
        DEFAULT CURRENT_DATE
);


-- 10. TABEL DETAIL STOK OPNAME

CREATE TABLE public.detail_stok_opname (
    id_detail_opname INT
        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_opname INT NOT NULL
        REFERENCES public.stok_opname(id_opname),
    id_produk INT NOT NULL
        REFERENCES public.produk(id_produk),
    stok_sistem INT NOT NULL
        CHECK (stok_sistem >= 0),
    stok_fisik INT NOT NULL
        CHECK (stok_fisik >= 0),
    selisih INT GENERATED ALWAYS AS
        (stok_fisik - stok_sistem) STORED,
    alasan_penyesuaian TEXT,
    UNIQUE (id_opname, id_produk),
    CHECK (
        stok_fisik = stok_sistem
        OR (
            alasan_penyesuaian IS NOT NULL
            AND LENGTH(TRIM(alasan_penyesuaian)) > 0
        )
    )
);


-- 11. TABEL MUTASI STOK

CREATE TABLE public.mutasi_stok (
    id_mutasi INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_produk INT NOT NULL
        REFERENCES public.produk(id_produk),
    id_user INT NOT NULL
        REFERENCES public."user"(id_user),
    tanggal_mutasi TIMESTAMPTZ NOT NULL
        DEFAULT NOW(),
    jenis_mutasi VARCHAR(30) NOT NULL
        CHECK (
            jenis_mutasi IN (
                'Barang Masuk',
                'Barang Keluar',
                'Penyesuaian'
            )
        ),
    jumlah INT NOT NULL,
    referensi VARCHAR(255) NOT NULL,
    CHECK (
        (jenis_mutasi = 'Barang Masuk' AND jumlah > 0)
        OR
        (jenis_mutasi = 'Barang Keluar' AND jumlah < 0)
        OR
        (jenis_mutasi = 'Penyesuaian' AND jumlah <> 0)
    )
);


-- 12. TABEL PENGAJUAN RESTOCK

CREATE TABLE public.pengajuan_restock (
    id_pengajuan INT
        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_user INT NOT NULL
        REFERENCES public."user"(id_user),
    tanggal_pengajuan DATE NOT NULL
        DEFAULT CURRENT_DATE,
    status_pengajuan VARCHAR(20) NOT NULL
        DEFAULT 'Menunggu'
        CHECK (
            status_pengajuan IN (
                'Menunggu',
                'Disetujui',
                'Ditolak'
            )
        ),
    id_owner INT
        REFERENCES public."user"(id_user),
    catatan_keputusan TEXT,
    CHECK (
        (status_pengajuan = 'Menunggu' AND id_owner IS NULL)
        OR
        (
            status_pengajuan IN ('Disetujui', 'Ditolak')
            AND id_owner IS NOT NULL
        )
    )
);


-- 13. TABEL DETAIL RESTOCK

CREATE TABLE public.detail_restock (
    id_detail_restock INT
        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengajuan INT NOT NULL
        REFERENCES public.pengajuan_restock(id_pengajuan),
    id_produk INT NOT NULL
        REFERENCES public.produk(id_produk),
    jumlah_pengajuan INT NOT NULL
        CHECK (jumlah_pengajuan > 0),
    UNIQUE (id_pengajuan, id_produk)
);


-- =============================================
-- DATA KONFIGURASI ROLE
-- =============================================

INSERT INTO public.role (nama_role)
VALUES
    ('Staf Gudang'),
    ('Owner'),
    ('Staf Penjualan');


-- =============================================
-- DATABASE INDEXES
-- =============================================

CREATE INDEX idx_user_role
    ON public."user"(id_role);

CREATE INDEX idx_produk_kategori
    ON public.produk(id_kategori);

CREATE INDEX idx_produk_satuan
    ON public.produk(id_satuan);

CREATE INDEX idx_penerimaan_supplier
    ON public.penerimaan(id_supplier);

CREATE INDEX idx_penerimaan_user
    ON public.penerimaan(id_user);

CREATE INDEX idx_detail_penerimaan_produk
    ON public.detail_penerimaan(id_produk);

CREATE INDEX idx_opname_user
    ON public.stok_opname(id_user);

CREATE INDEX idx_detail_opname_produk
    ON public.detail_stok_opname(id_produk);

CREATE INDEX idx_mutasi_produk
    ON public.mutasi_stok(id_produk);

CREATE INDEX idx_mutasi_user
    ON public.mutasi_stok(id_user);

CREATE INDEX idx_mutasi_tanggal
    ON public.mutasi_stok(tanggal_mutasi);

CREATE INDEX idx_restock_user
    ON public.pengajuan_restock(id_user);

CREATE INDEX idx_restock_owner
    ON public.pengajuan_restock(id_owner);

CREATE INDEX idx_restock_status
    ON public.pengajuan_restock(status_pengajuan);

CREATE INDEX idx_detail_restock_produk
    ON public.detail_restock(id_produk);


-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

ALTER TABLE public.role
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public."user"
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.kategori
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.satuan
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.produk
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.supplier
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.penerimaan
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.detail_penerimaan
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.stok_opname
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.detail_stok_opname
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.mutasi_stok
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.pengajuan_restock
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.detail_restock
    ENABLE ROW LEVEL SECURITY;


-- =============================================
-- INITIAL ACCESS PROTECTION
-- =============================================

REVOKE ALL ON TABLE
    public.role,
    public."user",
    public.kategori,
    public.satuan,
    public.produk,
    public.supplier,
    public.penerimaan,
    public.detail_penerimaan,
    public.stok_opname,
    public.detail_stok_opname,
    public.mutasi_stok,
    public.pengajuan_restock,
    public.detail_restock
FROM PUBLIC, anon, authenticated;

COMMIT;