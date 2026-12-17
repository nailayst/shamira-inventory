
import { supabase } from '../lib/supabase'


// =============================================
// GET STOCK AVAILABILITY
// =============================================

export async function getStockAvailability() {
  const { data, error } = await supabase.rpc(
    'get_ketersediaan_stok'
  )

  if (error) throw error

  return data || []
}
