BEGIN;

-- =============================================
-- SHAMIRA DAILY WEAR
-- INVENTORY MANAGEMENT SYSTEM
-- DATABASE FUNCTIONS
-- =============================================


-- =============================================
-- 1. CREATE PENERIMAAN
-- =============================================

CREATE OR REPLACE FUNCTION public.create_penerimaan(
    p_id_supplier INTEGER,
    p_tanggal_penerimaan DATE,
    p_details JSONB
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_id_user INTEGER;
    v_id_penerimaan INTEGER;
    v_id_produk INTEGER;
    v_jumlah INTEGER;
    v_detail JSONB;
BEGIN

    -- 1. Validasi role

    IF public.get_current_role()
        IS DISTINCT FROM 'Staf Gudang'
    THEN
        RAISE EXCEPTION
            'Anda tidak memiliki akses untuk mencatat penerimaan.';
    END IF;


    -- 2. Ambil identitas pengguna

    v_id_user := public.get_current_user_id();

    IF auth.uid() IS NULL OR v_id_user IS NULL THEN
        RAISE EXCEPTION
            'Pengguna tidak ditemukan.';
    END IF;


    -- 3. Validasi supplier

    IF p_id_supplier IS NULL OR NOT EXISTS (
        SELECT 1
        FROM public.supplier
        WHERE id_supplier = p_id_supplier
    ) THEN
        RAISE EXCEPTION
            'Supplier tidak ditemukan.';
    END IF;


    -- 4. Validasi tanggal penerimaan

    IF p_tanggal_penerimaan IS NULL THEN
        RAISE EXCEPTION
            'Tanggal penerimaan wajib diisi.';
    END IF;

    IF p_tanggal_penerimaan >
        (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE
    THEN
        RAISE EXCEPTION
            'Tanggal penerimaan tidak boleh melebihi hari ini.';
    END IF;


    -- 5. Validasi detail penerimaan

    IF p_details IS NULL
        OR jsonb_typeof(p_details) <> 'array'
    THEN
        RAISE EXCEPTION
            'Format detail penerimaan tidak valid.';
    END IF;

    IF jsonb_array_length(p_details) = 0 THEN
        RAISE EXCEPTION
            'Minimal satu produk harus ditambahkan.';
    END IF;


    -- 6. Validasi setiap produk dan jumlah

    FOR v_detail IN
        SELECT value
        FROM jsonb_array_elements(p_details)
    LOOP

        IF jsonb_typeof(v_detail)
            IS DISTINCT FROM 'object'
        THEN
            RAISE EXCEPTION
                'Format detail produk tidak valid.';
        END IF;

        IF COALESCE(v_detail->>'id_produk', '')
            !~ '^[1-9][0-9]*$'
        THEN
            RAISE EXCEPTION
                'ID produk tidak valid.';
        END IF;

        IF COALESCE(v_detail->>'jumlah', '')
            !~ '^[1-9][0-9]*$'
        THEN
            RAISE EXCEPTION
                'Jumlah penerimaan harus berupa bilangan bulat positif.';
        END IF;

        v_id_produk :=
            (v_detail->>'id_produk')::INTEGER;

        IF NOT EXISTS (
            SELECT 1
            FROM public.produk
            WHERE id_produk = v_id_produk
        ) THEN
            RAISE EXCEPTION
                'Produk dengan ID % tidak ditemukan.',
                v_id_produk;
        END IF;

    END LOOP;


    -- 7. Validasi produk duplikat

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_details) AS item
        GROUP BY (item->>'id_produk')::INTEGER
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Produk tidak boleh duplikat dalam satu penerimaan.';
    END IF;


    -- 8. Simpan header penerimaan

    INSERT INTO public.penerimaan (
        id_supplier,
        id_user,
        tanggal_penerimaan
    )
    VALUES (
        p_id_supplier,
        v_id_user,
        p_tanggal_penerimaan
    )
    RETURNING id_penerimaan
    INTO v_id_penerimaan;


    -- 9. Proses detail penerimaan

    FOR v_detail IN
        SELECT value
        FROM jsonb_array_elements(p_details)
        ORDER BY (value->>'id_produk')::INTEGER
    LOOP

        v_id_produk :=
            (v_detail->>'id_produk')::INTEGER;

        v_jumlah :=
            (v_detail->>'jumlah')::INTEGER;


        -- Tambahkan stok produk

        UPDATE public.produk
        SET stok = stok + v_jumlah
        WHERE id_produk = v_id_produk;

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'Produk tidak ditemukan.';
        END IF;


        -- Simpan detail penerimaan

        INSERT INTO public.detail_penerimaan (
            id_penerimaan,
            id_produk,
            jumlah
        )
        VALUES (
            v_id_penerimaan,
            v_id_produk,
            v_jumlah
        );


        -- Catat mutasi barang masuk

        INSERT INTO public.mutasi_stok (
            id_produk,
            id_user,
            jenis_mutasi,
            jumlah,
            referensi
        )
        VALUES (
            v_id_produk,
            v_id_user,
            'Barang Masuk',
            v_jumlah,
            'Penerimaan #' || v_id_penerimaan
        );

    END LOOP;


    -- 10. Kembalikan ID penerimaan

    RETURN v_id_penerimaan;

END;
$$;


-- =============================================
-- FUNCTION ACCESS PROTECTION
-- =============================================

REVOKE ALL ON FUNCTION
    public.create_penerimaan(INTEGER, DATE, JSONB)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.create_penerimaan(INTEGER, DATE, JSONB)
TO authenticated;


COMMIT;