import { supabase } from '../lib/supabase'

// ========================================
// GET SUPPLIERS
// ========================================

export async function getSuppliers() {
  const { data, error } = await supabase
    .from('supplier')
    .select('*')
    .order('nama_supplier', { ascending: true })

  if (error) throw error

  return data
}

// ========================================
// SUPPLIER PAYLOAD
// ========================================

function supplierPayload(supplier) {
  return {
    nama_supplier: supplier.nama_supplier.trim(),
    informasi_supplier:
      supplier.informasi_supplier.trim(),
  }
}

// ========================================
// CREATE SUPPLIER
// ========================================

export async function createSupplier(supplier) {
  const { data, error } = await supabase
    .from('supplier')
    .insert(supplierPayload(supplier))
    .select()
    .single()

  if (error) throw error

  return data
}

// ========================================
// UPDATE SUPPLIER
// ========================================

export async function updateSupplier(id, supplier) {
  const { data, error } = await supabase
    .from('supplier')
    .update(supplierPayload(supplier))
    .eq('id_supplier', id)
    .select()
    .single()

  if (error) throw error

  return data
}

// ========================================
// DELETE SUPPLIER
// ========================================

export async function deleteSupplier(id) {
  const { data, error } = await supabase
    .from('supplier')
    .delete()
    .eq('id_supplier', id)
    .select('id_supplier')
    .single()

  if (error) throw error

  return data
}