BEGIN;

-- =============================================
-- SHAMIRA DAILY WEAR
-- SECURITY AND RLS POLICIES
-- =============================================


-- =============================================
-- 1. HELPER FUNCTIONS
-- =============================================

-- Mendapatkan ID pengguna yang sedang login

CREATE OR REPLACE FUNCTION public.get_current_user_id()
RETURNS INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT u.id_user
    FROM public."user" u
    WHERE u.auth_user_id = auth.uid();
$$;


-- Mendapatkan role pengguna yang sedang login

CREATE OR REPLACE FUNCTION public.get_current_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT r.nama_role::TEXT
    FROM public."user" u
    JOIN public.role r
        ON u.id_role = r.id_role
    WHERE u.auth_user_id = auth.uid();
$$;


-- Membatasi akses helper functions

REVOKE ALL ON FUNCTION public.get_current_user_id()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.get_current_role()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_current_user_id()
TO authenticated;

GRANT EXECUTE ON FUNCTION public.get_current_role()
TO authenticated;


-- =============================================
-- 2. DATABASE ACCESS GRANTS
-- =============================================

GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT ON TABLE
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
TO authenticated;


-- Master data kategori

GRANT INSERT, UPDATE
ON public.kategori
TO authenticated;


-- Master data satuan

GRANT INSERT, UPDATE
ON public.satuan
TO authenticated;


-- Master data supplier

GRANT INSERT, UPDATE
ON public.supplier
TO authenticated;


-- Master data produk
-- Stok tidak boleh diubah secara langsung

GRANT INSERT (
    id_kategori,
    id_satuan,
    sku,
    nama_produk,
    harga_beli,
    stok_minimum
)
ON public.produk
TO authenticated;

GRANT UPDATE (
    id_kategori,
    id_satuan,
    sku,
    nama_produk,
    harga_beli,
    stok_minimum
)
ON public.produk
TO authenticated;


-- Pengguna hanya dapat memperbarui nama sendiri

GRANT UPDATE (nama_user)
ON public."user"
TO authenticated;


-- =============================================
-- 3. POLICY TABEL ROLE
-- =============================================

CREATE POLICY role_select
ON public.role
FOR SELECT
TO authenticated
USING (
    public.get_current_role() IS NOT NULL
);


-- =============================================
-- 4. POLICY TABEL USER
-- =============================================

CREATE POLICY user_select_own
ON public."user"
FOR SELECT
TO authenticated
USING (
    auth_user_id = (SELECT auth.uid())
);

CREATE POLICY user_select_inventory
ON public."user"
FOR SELECT
TO authenticated
USING (
    public.get_current_role()
    IN ('Staf Gudang', 'Owner')
);

CREATE POLICY user_update_own
ON public."user"
FOR UPDATE
TO authenticated
USING (
    auth_user_id = (SELECT auth.uid())
)
WITH CHECK (
    auth_user_id = (SELECT auth.uid())
);


-- =============================================
-- 5. POLICY TABEL KATEGORI
-- =============================================

CREATE POLICY kategori_select
ON public.kategori
FOR SELECT
TO authenticated
USING (
    public.get_current_role()
    IN ('Staf Gudang', 'Owner', 'Staf Penjualan')
);

CREATE POLICY kategori_insert
ON public.kategori
FOR INSERT
TO authenticated
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
);

CREATE POLICY kategori_update
ON public.kategori
FOR UPDATE
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
)
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 6. POLICY TABEL SATUAN
-- =============================================

CREATE POLICY satuan_select
ON public.satuan
FOR SELECT
TO authenticated
USING (
    public.get_current_role()
    IN ('Staf Gudang', 'Owner', 'Staf Penjualan')
);

CREATE POLICY satuan_insert
ON public.satuan
FOR INSERT
TO authenticated
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
);

CREATE POLICY satuan_update
ON public.satuan
FOR UPDATE
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
)
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 7. POLICY TABEL PRODUK
-- =============================================

CREATE POLICY produk_select
ON public.produk
FOR SELECT
TO authenticated
USING (
    public.get_current_role()
    IN ('Staf Gudang', 'Owner')
);

CREATE POLICY produk_insert
ON public.produk
FOR INSERT
TO authenticated
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
    AND stok = 0
);

CREATE POLICY produk_update
ON public.produk
FOR UPDATE
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
)
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 8. POLICY TABEL SUPPLIER
-- =============================================

CREATE POLICY supplier_select
ON public.supplier
FOR SELECT
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
);

CREATE POLICY supplier_insert
ON public.supplier
FOR INSERT
TO authenticated
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
);

CREATE POLICY supplier_update
ON public.supplier
FOR UPDATE
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
)
WITH CHECK (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 9. POLICY TABEL PENERIMAAN
-- =============================================

CREATE POLICY penerimaan_select
ON public.penerimaan
FOR SELECT
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 10. POLICY DETAIL PENERIMAAN
-- =============================================

CREATE POLICY detail_penerimaan_select
ON public.detail_penerimaan
FOR SELECT
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 11. POLICY TABEL STOK OPNAME
-- =============================================

CREATE POLICY stok_opname_select
ON public.stok_opname
FOR SELECT
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 12. POLICY DETAIL STOK OPNAME
-- =============================================

CREATE POLICY detail_stok_opname_select
ON public.detail_stok_opname
FOR SELECT
TO authenticated
USING (
    public.get_current_role() = 'Staf Gudang'
);


-- =============================================
-- 13. POLICY TABEL MUTASI STOK
-- =============================================

CREATE POLICY mutasi_stok_select
ON public.mutasi_stok
FOR SELECT
TO authenticated
USING (
    public.get_current_role()
    IN ('Staf Gudang', 'Owner')
);


-- =============================================
-- 14. POLICY PENGAJUAN RESTOCK
-- =============================================

CREATE POLICY pengajuan_restock_select
ON public.pengajuan_restock
FOR SELECT
TO authenticated
USING (
    public.get_current_role()
    IN ('Staf Gudang', 'Owner')
);


-- =============================================
-- 15. POLICY DETAIL RESTOCK
-- =============================================

CREATE POLICY detail_restock_select
ON public.detail_restock
FOR SELECT
TO authenticated
USING (
    public.get_current_role()
    IN ('Staf Gudang', 'Owner')
);


-- =============================================
-- 16. FUNCTION KETERSEDIAAN STOK
-- =============================================

-- Staf Penjualan dapat melihat stok
-- tanpa mendapatkan informasi harga beli

CREATE OR REPLACE FUNCTION public.get_ketersediaan_stok()
RETURNS TABLE (
    id_produk INT,
    sku VARCHAR,
    nama_produk VARCHAR,
    nama_kategori VARCHAR,
    nama_satuan VARCHAR,
    stok INT,
    status_stok TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT
        p.id_produk,
        p.sku,
        p.nama_produk,
        k.nama_kategori,
        s.nama_satuan,
        p.stok,
        CASE
            WHEN p.stok = 0 THEN 'Habis'
            WHEN p.stok <= p.stok_minimum THEN 'Menipis'
            ELSE 'Aman'
        END
    FROM public.produk p
    JOIN public.kategori k
        ON p.id_kategori = k.id_kategori
    JOIN public.satuan s
        ON p.id_satuan = s.id_satuan
    WHERE public.get_current_role()
        IN ('Staf Gudang', 'Owner', 'Staf Penjualan')
    ORDER BY p.nama_produk;
$$;

REVOKE ALL ON FUNCTION public.get_ketersediaan_stok()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_ketersediaan_stok()
TO authenticated;


COMMIT;