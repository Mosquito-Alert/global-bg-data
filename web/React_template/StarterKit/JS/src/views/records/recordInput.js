export const fieldGroups = [
  ['Sampling', [
    ['record_id', 'text', true], ['sampling_id', 'text', true], ['trap_status', 'text', true],
    ['start_date', 'date'], ['end_date', 'date'], ['trapping_effort', 'decimal'],
    ['sampling_comments', 'text'], ['institution', 'text'], ['source', 'text'],
  ]],
  ['Location and trap', [
    ['country', 'text', true], ['latitude', 'decimal', true], ['longitude', 'decimal', true],
    ['location_name', 'text'], ['province', 'text'], ['city', 'text'], ['postal_code', 'text'],
    ['altitude_m', 'decimal'], ['masked', 'boolean'], ['land_use', 'text'], ['land_use_detail', 'text'],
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

function normalizeValue(value, type) {
  if (type === 'date') {
    const date = value instanceof Date ? value.toISOString().slice(0, 10) : String(value).trim()
    const parsed = new Date(date)
    if (/^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(parsed) && parsed.toISOString().slice(0, 10) === date) {
      return date
    }
    throw new Error('use a valid date in YYYY-MM-DD format.')
  }
  if (type === 'boolean') {
    const flag = String(value).trim().toLowerCase()
    if (flag === 'true' || flag === 'false') return flag === 'true'
    throw new Error('enter true or false.')
  }
  const trimmed = String(value).trim()
  if (type === 'text') return trimmed

  const number = Number(trimmed)
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(trimmed) || !Number.isFinite(number)) {
    throw new Error('enter a number.')
  }
  if (type === 'integer' && (!Number.isSafeInteger(number) || number < 0)) {
    throw new Error('enter a nonnegative whole number.')
  }
  return number
}

export function normalizeRecord(values) {
  const record = {}
  const errors = []
  for (const [name, type, required] of fields) {
    const value = values[name]
    if (value == null || String(value).trim() === '') {
      if (required) errors.push(`${fieldLabel(name)} is required.`)
      continue
    }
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
  const known = new Set(fields.map(([name]) => name))
  const unknown = [...new Set(headers.filter((name) => !known.has(name)))]
  if (unknown.length) {
    throw new Error(`Unrecognized columns: ${unknown.map((name) => name || '(blank)').join(', ')}. Use the CSV template.`)
  }
  if (new Set(headers).size !== headers.length) throw new Error('Column names must be unique.')
  const missing = fields.filter(([name, , required]) => required && !headers.includes(name))
  if (missing.length) throw new Error(`Missing required columns: ${missing.map(([name]) => name).join(', ')}.`)

  const records = []
  const errors = []
  const ids = new Set()
  dataRows.forEach((row, index) => {
    if (!row.some((value) => value != null && String(value).trim() !== '')) return
    const { record, errors: rowErrors } = normalizeRecord(
      Object.fromEntries(headers.map((name, column) => [name, row[column]])),
    )
    if (row.slice(headers.length).some((value) => value != null && String(value).trim() !== '')) {
      rowErrors.push('Some cells have no column header.')
    }
    if (record.record_id && ids.has(record.record_id)) rowErrors.push('Record ID is repeated in this file.')
    if (record.record_id) ids.add(record.record_id)
    errors.push(...rowErrors.map((message) => `Row ${index + 2} — ${message}`))
    records.push(record)
  })
  if (!records.length) throw new Error('The file contains no records.')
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
