import { createClient } from '@supabase/supabase-js'

const projectUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
const schema = import.meta.env.VITE_SUPABASE_SCHEMA?.trim() || 'public'
const tableName = import.meta.env.VITE_SUPABASE_TABLE?.trim() || 'global_bg_records'
const orderColumns = (import.meta.env.VITE_SUPABASE_ORDER_BY?.trim() || 'record_id')
  .split(',')
  .map((column) => column.trim())
  .filter(Boolean)

function configureSupabase() {
  const missingSettings = Object.entries({
    VITE_SUPABASE_URL: projectUrl,
    VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    VITE_SUPABASE_ORDER_BY: orderColumns.length,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name)

  if (missingSettings.length) {
    return { configurationError: `Set ${missingSettings.join(', ')} using .env.example, then rebuild the app.` }
  }

  try {
    return {
      supabase: createClient(projectUrl, publishableKey, {
        db: { schema },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }),
    }
  } catch {
    return { configurationError: 'Check that VITE_SUPABASE_URL is a valid Supabase Project URL.' }
  }
}

export const { supabase, configurationError } = configureSupabase()

export const isGlobalBgTable = schema === 'public' && tableName === 'global_bg_records'
export const RECORDS_PAGE_SIZE = 25

export function getRecordsPage(offset, signal) {
  let query = supabase.from(tableName).select('*', { count: 'exact' })

  for (const column of orderColumns) {
    query = query.order(column, { ascending: true })
  }

  return query.range(offset, offset + RECORDS_PAGE_SIZE - 1).abortSignal(signal)
}

// Keep public browsing anonymous even when a contributor is signed in.
let writer

export function getRecordsWriter() {
  writer ??= createClient(projectUrl, publishableKey, {
    db: { schema },
    auth: { detectSessionInUrl: false, storageKey: 'global-bg-contributor' },
  })
  return writer
}

export function insertRecords(records) {
  return getRecordsWriter().from(tableName).insert(records, { defaultToNull: false })
}
