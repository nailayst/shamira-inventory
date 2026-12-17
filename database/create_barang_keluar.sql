BEGIN;

-- =============================================
-- SHAMIRA DAILY WEAR
-- INVENTORY MANAGEMENT SYSTEM
-- DATABASE FUNCTIONS
-- =============================================


-- =============================================
-- 1. CREATE BARANG KELUAR
-- =============================================

CREATE OR REPLACE FUNCTION public.create_barang_keluar(
    p_referensi VARCHAR,
    p_details JSONB
)
RETURNS VARCHAR
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_id_user INTEGER;
    v_id_produk INTEGER;
    v_jumlah INTEGER;
    v_stok INTEGER;
    v_nama_produk VARCHAR;
    v_referensi VARCHAR;
    v_detail JSONB;
BEGIN

    -- 1. Validasi role

    IF public.get_current_role()
        IS DISTINCT FROM 'Staf Gudang'
    THEN
        RAISE EXCEPTION
            'Anda tidak memiliki akses untuk mencatat barang keluar.';
    END IF;


    -- 2. Ambil identitas pengguna

    v_id_user := public.get_current_user_id();

    IF auth.uid() IS NULL OR v_id_user IS NULL THEN
        RAISE EXCEPTION
            'Pengguna tidak ditemukan.';
    END IF;


    -- 3. Validasi referensi POS

    v_referensi := UPPER(TRIM(p_referensi));

    IF v_referensi IS NULL
        OR LENGTH(v_referensi) = 0
    THEN
        RAISE EXCEPTION
            'Referensi POS wajib diisi.';
    END IF;

    IF LENGTH(v_referensi) > 255 THEN
        RAISE EXCEPTION
            'Referensi POS maksimal 255 karakter.';
    END IF;


    -- 4. Kunci referensi selama transaksi
    -- Mencegah referensi yang sama diproses bersamaan

    PERFORM pg_advisory_xact_lock(
        hashtextextended(
            'barang_keluar:' || v_referensi,
            0
        )
    );


    -- 5. Validasi referensi duplikat

    IF EXISTS (
        SELECT 1
        FROM public.mutasi_stok
        WHERE jenis_mutasi = 'Barang Keluar'
        AND UPPER(TRIM(referensi)) = v_referensi
    ) THEN
        RAISE EXCEPTION
            'Referensi POS % sudah digunakan.',
            v_referensi;
    END IF;


    -- 6. Validasi detail barang keluar

    IF p_details IS NULL
        OR jsonb_typeof(p_details) <> 'array'
    THEN
        RAISE EXCEPTION
            'Format detail barang keluar tidak valid.';
    END IF;

    IF jsonb_array_length(p_details) = 0 THEN
        RAISE EXCEPTION
            'Minimal satu produk harus ditambahkan.';
    END IF;


    -- 7. Validasi setiap produk dan jumlah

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
                'Jumlah barang keluar harus berupa bilangan bulat positif.';
        END IF;

        IF (v_detail->>'id_produk')::NUMERIC
            > 2147483647
        THEN
            RAISE EXCEPTION
                'ID produk melebihi batas yang diizinkan.';
        END IF;

        IF (v_detail->>'jumlah')::NUMERIC
            > 2147483647
        THEN
            RAISE EXCEPTION
                'Jumlah barang keluar melebihi batas yang diizinkan.';
        END IF;

    END LOOP;


    -- 8. Validasi produk duplikat

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_details) AS item
        GROUP BY (item->>'id_produk')::INTEGER
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Produk tidak boleh duplikat dalam satu transaksi.';
    END IF;


    -- 9. Proses setiap produk

    FOR v_detail IN
        SELECT value
        FROM jsonb_array_elements(p_details)
        ORDER BY (value->>'id_produk')::INTEGER
    LOOP

        v_id_produk :=
            (v_detail->>'id_produk')::INTEGER;

        v_jumlah :=
            (v_detail->>'jumlah')::INTEGER;


        -- Ambil dan kunci data stok produk

        SELECT
            stok,
            nama_produk
        INTO
            v_stok,
            v_nama_produk
        FROM public.produk
        WHERE id_produk = v_id_produk
        FOR UPDATE;


        -- Validasi keberadaan produk

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'Produk dengan ID % tidak ditemukan.',
                v_id_produk;
        END IF;


        -- Validasi ketersediaan stok

        IF v_jumlah > v_stok THEN
            RAISE EXCEPTION
                'Stok produk % tidak mencukupi. Stok tersedia: %, jumlah diminta: %.',
                v_nama_produk,
                v_stok,
                v_jumlah;
        END IF;


        -- Kurangi stok produk

        UPDATE public.produk
        SET stok = stok - v_jumlah
        WHERE id_produk = v_id_produk;


        -- Catat mutasi barang keluar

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
            'Barang Keluar',
            -v_jumlah,
            v_referensi
        );

    END LOOP;


    -- 10. Kembalikan referensi transaksi

    RETURN v_referensi;

END;
$$;


-- =============================================
-- FUNCTION ACCESS PROTECTION
-- =============================================

REVOKE ALL ON FUNCTION
    public.create_barang_keluar(VARCHAR, JSONB)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.create_barang_keluar(VARCHAR, JSONB)
TO authenticated;


COMMIT;