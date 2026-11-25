import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { useEffect, useMemo, useState } from 'react'
import { Alert, Button, Card, Spinner } from 'react-bootstrap'
import DataTable from '@/components/table/DataTable'
import { getRecordsPage, isGlobalBgTable, RECORDS_PAGE_SIZE } from '@/lib/supabase'
import './records.css'

const recordFields = [
  'country', 'location_name', 'start_date', 'genus', 'species', 'individual_count', 'trap_status',
  'record_id', 'sampling_id', 'trap_id', 'trap_method', 'trap_type', 'lure_type',
  'province', 'city', 'postal_code', 'latitude', 'longitude', 'masked', 'altitude_m',
  'land_use', 'land_use_detail', 'trap_comments', 'end_date', 'sampling_comments', 'trapping_effort',
  'total_eggs', 'lifestage', 'unfed_female_count', 'bloodfed_female_count', 'sugarfed_female_count',
  'unfed_male_count', 'sugarfed_male_count', 'identification_method', 'institution',
  'classification_comments', 'source', 'created_at', 'updated_at',
]
const emptyRows = []
const emptyMessage = <span role="status">No records available.</span>
const numberFormat = new Intl.NumberFormat()

function formatValue(value) {
  if (value == null || value === '') {
    return (
      <>
        <span className="text-body-secondary" aria-hidden="true">—</span>
        <span className="visually-hidden">Missing value</span>
      </>
    )
  }

  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

export default function RecordsTable() {
  const [pageOffsets, setPageOffsets] = useState([0])
  const [retryCount, setRetryCount] = useState(0)
  const [result, setResult] = useState(null)
  const offset = pageOffsets.at(-1)

  useEffect(() => {
    const controller = new AbortController()

    async function loadRecords() {
      try {
        const { data, count, error } = await getRecordsPage(offset, controller.signal)
        if (controller.signal.aborted) return

        if (error?.code === 'PGRST103' && offset > 0) {
          setPageOffsets([0])
        } else if (error) {
          setResult({ error: error.message })
        } else {
          setResult({ rows: data, count })
        }
      } catch (error) {
        if (!controller.signal.aborted) setResult({ error: error.message })
      }
    }

    loadRecords()
    return () => controller.abort()
  }, [offset, retryCount])

  const rows = result?.rows ?? emptyRows
  const columns = useMemo(() => {
    const fields = rows.length ? Object.keys(rows[0]) : isGlobalBgTable ? recordFields : emptyRows
    const orderedFields = [
      ...recordFields.filter((field) => fields.includes(field)),
      ...fields.filter((field) => !recordFields.includes(field)),
    ]

    return orderedFields.map((field) => ({
      id: field,
      header: field.replaceAll('_', ' '),
      accessorFn: (row) => row[field],
      cell: ({ getValue }) => formatValue(getValue()),
    }))
  }, [rows])

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    enableSorting: false,
  })

  const loading = result === null
  const showTable = !loading && !result.error && columns.length > 0
  const end = offset + rows.length
  const hasPrevious = pageOffsets.length > 1
  const hasNext = rows.length > 0 && (result.count === null ? rows.length === RECORDS_PAGE_SIZE : end < result.count)
  const recordRange = rows.length === 1 ? numberFormat.format(end) : `${numberFormat.format(offset + 1)}–${numberFormat.format(end)}`
  const recordTotal = result?.count == null ? '' : ` of ${numberFormat.format(result.count)}`
  const recordLabel = (result?.count ?? rows.length) === 1 ? 'record' : 'records'

  function goToPage(offsets) {
    setResult(null)
    setPageOffsets(offsets)
  }

  function retry() {
    setResult(null)
    setRetryCount((count) => count + 1)
  }

  return (
    <Card className="mb-0">
      <Card.Body className={showTable ? 'p-0' : 'p-4'}>
        {loading ? (
          <div className="d-flex align-items-center gap-2 text-body-secondary" role="status">
            <Spinner animation="border" size="sm" aria-hidden="true" />
            Loading records…
          </div>
        ) : result.error ? (
          <>
            <Alert variant="danger" role="alert" className="mb-3">
              <p className="fw-semibold mb-1">Couldn’t load records</p>
              <p className="mb-0">{result.error}</p>
            </Alert>
            <Button variant="outline-secondary" onClick={retry}>Try again</Button>
          </>
        ) : showTable ? (
          <DataTable table={table} className="bg-records-table" label="Mosquito trapping records" emptyMessage={emptyMessage} />
        ) : (
          <p className="text-body-secondary mb-0">{emptyMessage}</p>
        )}
      </Card.Body>

      {(rows.length > 0 || hasPrevious) && (
        <Card.Footer className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span className="text-body-secondary" role="status">
            {rows.length > 0 && `Showing ${recordRange}${recordTotal} ${recordLabel}`}
          </span>
          <nav className="d-flex gap-2" aria-label="Records pages">
            <Button variant="outline-secondary" size="sm" disabled={!hasPrevious || loading} onClick={() => goToPage(pageOffsets.slice(0, -1))}>
              Previous
            </Button>
            <Button variant="outline-secondary" size="sm" disabled={!hasNext} onClick={() => goToPage([...pageOffsets, end])}>
              Next
            </Button>
          </nav>
        </Card.Footer>
      )}
    </Card>
  )
}
