import { createClient as createMockClient } from '@/services/supabase/client'

export const createClient = () => {
  return createMockClient()
}
