export const fieldGroups = [
  ['Sampling', [
    ['sampling_id', 'text'], ['trap_status', 'text'],
    ['start_date', 'timestamp'], ['end_date', 'timestamp'], ['trapping_effort', 'interval'],
    ['sampling_comments', 'text'], ['institution', 'text'], ['source', 'text'],
  ]],
  ['Location and trap', [
    ['country', 'text'], ['latitude', 'decimal'], ['longitude', 'decimal'],
    ['location_name', 'text'], ['province', 'text'], ['city', 'text'], ['postal_code', 'text'],
    ['altitude_m', 'decimal'], ['masked', 'text'], ['land_use', 'text'], ['land_use_detail', 'text'],
    ['trap_id', 'text'], ['trap_method', 'text'], ['trap_type', 'text'], ['lure_type', 'text'],
    ['trap_comments', 'text'],
  ]],
  ['Catch and identification', [
    ['genus', 'text'], ['species', 'text'], ['lifestage', 'text'], ['individual_count', 'integer'],
    ['total_eggs', 'integer'], ['unfed_female_count', 'integer'], ['bloodfed_female_count', 'integer'],
    ['sugarfed_female_count', 'integer'], ['unfed_male_count', 'integer'], ['sugarfed_male_count', 'integer'],
    ['identification_method', 'text'], ['classification_comments', 'text'],
  ]],
]

export const fields = fieldGroups.flatMap(([, group]) => group)
export const fieldLabel = (name) => name.replaceAll('_', ' ').replace(/^./, (char) => char.toUpperCase())

function normalizeTimestamp(value) {
  const input = value instanceof Date ? value.toISOString().slice(0, -1) : String(value).trim()
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,6}))?)?)?$/.exec(input)
  if (match) {
    const [, date, hours = '00', minutes = '00', seconds = '00', fraction = ''] = match
    const parsedDate = new Date(date)
    if (date >= '0001-01-01' && Number.isFinite(parsedDate.getTime())
      && parsedDate.toISOString().slice(0, 10) === date && hours < '24' && minutes < '60' && seconds < '60') {
      return `${date}T${hours}:${minutes}:${seconds}.${fraction.padEnd(6, '0')}`
    }
  }
  throw new Error('Use YYYY-MM-DD or YYYY-MM-DD HH:MM[:SS] without a time zone.')
}

function normalizeValue(value, type) {
  if (type === 'timestamp') return normalizeTimestamp(value)
  const trimmed = String(value).trim()
  if (type === 'text' || type === 'interval') return trimmed

  const number = Number(trimmed)
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(trimmed) || !Number.isFinite(number)) {
    throw new Error('enter a number.')
  }
  if (type === 'integer' && (!Number.isInteger(number) || number < 0 || number > 2147483647)) {
    throw new Error('enter a whole number between 0 and 2,147,483,647.')
  }
  return number
}

export function normalizeRecord(values) {
  const record = {}
  const errors = []
  for (const [name, type] of fields) {
    const value = values[name]
    if (value == null || String(value).trim() === '') continue
    try {
      record[name] = normalizeValue(value, type)
    } catch (error) {
      errors.push(`${fieldLabel(name)} requires a valid value. ${error.message}`)
    }
  }
  if (Math.abs(record.latitude) > 90) errors.push('Latitude must be between −90 and 90.')
  if (Math.abs(record.longitude) > 180) errors.push('Longitude must be between −180 and 180.')
  if (record.end_date < record.start_date) errors.push('End date must be on or after the start date.')
  return { record, errors }
}

export function validateImport(rows) {
  const [header = [], ...dataRows] = rows
  const headers = header.map((value) => String(value ?? '').trim().toLowerCase())
  const writable = new Set(fields.map(([name]) => name))
  const known = new Set([...writable, 'record_id', 'created_at', 'updated_at'])
  const unknown = [...new Set(headers.filter((name) => !known.has(name)))]
  if (unknown.length) {
    throw new Error(`Unrecognized columns: ${unknown.map((name) => name || '(blank)').join(', ')}. Use the CSV template.`)
  }
  if (new Set(headers).size !== headers.length) throw new Error('Column names must be unique.')
  const inputColumns = headers.flatMap((name, index) => writable.has(name) ? [[name, index]] : [])

  const records = []
  const errors = []
  dataRows.forEach((row, index) => {
    const { record, errors: rowErrors } = normalizeRecord(
      Object.fromEntries(inputColumns.map(([name, column]) => [name, row[column]])),
    )
    if (row.slice(headers.length).some((value) => value != null && String(value).trim() !== '')) {
      rowErrors.push('Some cells have no column header.')
    }
    errors.push(...rowErrors.map((message) => `Row ${index + 2} — ${message}`))
    if (Object.keys(record).length) records.push(record)
  })
  if (!records.length && !errors.length) throw new Error('The file contains no records with data to import.')
  return { records, errors }
}

export async function readImport(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error('Choose a file 5 MB or smaller.')
  const name = file.name.toLowerCase()
  if (name.endsWith('.xlsx')) {
    const { readSheet } = await import('read-excel-file/browser')
    return readSheet(file, 1)
  }
  if (name.endsWith('.csv')) {
    const { default: Papa } = await import('papaparse')
    const { data, errors } = Papa.parse(await file.text(), { delimiter: ',' })
    if (errors.length) throw new Error(errors[0].message)
    return data
  }
  throw new Error('Choose an Excel (.xlsx) or CSV (.csv) file.')
}
