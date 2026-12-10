import { useEffect, useState } from 'react'
import { Alert, Button, Card, Col, Form, Row, Table } from 'react-bootstrap'
import { getRecordsWriter, insertRecords, isGlobalBgTable } from '@/lib/supabase'
import { fieldGroups, fieldLabel, fields, normalizeRecord, readImport, validateImport } from './recordInput'

function Messages({ errors, success }) {
  return (
    <>
      {errors.length > 0 && (
        <Alert variant="danger" role="alert">
          <ul className="mb-0">
            {errors.slice(0, 20).map((error, index) => <li key={index}>{error}</li>)}
          </ul>
          {errors.length > 20 && <p className="mb-0">{errors.length - 20} more errors.</p>}
        </Alert>
      )}
      {success && <Alert variant="success" role="status">{success}</Alert>}
    </>
  )
}

function useSaveRecords() {
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState([])
  const [success, setSuccess] = useState('')

  async function save(records, reset) {
    setBusy(true)
    setErrors([])
    setSuccess('')
    try {
      const { error } = await insertRecords(records)
      if (error) throw error
      reset()
      setSuccess(records.length === 1 ? '1 record inserted.' : `${records.length} records inserted.`)
    } catch (error) {
      setErrors([error.message || 'The insert failed.'])
    } finally {
      setBusy(false)
    }
  }

  return { busy, errors, setErrors, success, setSuccess, save }
}

function SingleRecord() {
  const { busy, errors, setErrors, success, setSuccess, save } = useSaveRecords()

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const result = normalizeRecord(Object.fromEntries(new FormData(form)))
    setSuccess('')
    if (result.errors.length) {
      setErrors(result.errors)
      return
    }
    save([result.record], () => form.reset())
  }

  return (
    <Form onSubmit={submit}>
      <Messages errors={errors} success={success} />
      <fieldset disabled={busy}>
        {fieldGroups.map(([group, columns]) => (
          <Card key={group} className="mb-3">
            <Card.Body>
              <h2 className="h5">{group}</h2>
              <Row className="g-3">
                {columns.map(([name, type, required]) => (
                  <Col md={6} lg={4} key={name}>
                    <Form.Group controlId={name}>
                      <Form.Label>{fieldLabel(name)}{required && ' *'}</Form.Label>
                      {type === 'boolean' ? (
                        <Form.Select name={name} defaultValue="">
                          <option value="">Unspecified</option>
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </Form.Select>
                      ) : (
                        <Form.Control name={name} required={required}
                          type={type === 'decimal' || type === 'integer' ? 'number' : type}
                          step={type === 'decimal' ? 'any' : undefined}
                          min={type === 'integer' ? 0 : undefined} />
                      )}
                    </Form.Group>
                  </Col>
                ))}
              </Row>
            </Card.Body>
          </Card>
        ))}
        <Button type="submit">{busy ? 'Saving…' : 'Insert record'}</Button>
      </fieldset>
    </Form>
  )
}

const previewColumns = ['record_id', 'sampling_id', 'country', 'start_date', 'species', 'individual_count']
const csvTemplate = `data:text/csv;charset=utf-8,${encodeURIComponent(fields.map(([name]) => name).join(',') + '\r\n')}`

function BatchImport() {
  const [records, setRecords] = useState([])
  const [reading, setReading] = useState(false)
  const { busy, errors, setErrors, success, setSuccess, save } = useSaveRecords()

  async function selectFile(event) {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return
    setReading(true)
    setRecords([])
    setErrors([])
    setSuccess('')
    try {
      const result = validateImport(await readImport(file))
      setErrors(result.errors)
      if (!result.errors.length) setRecords(result.records)
    } catch (error) {
      setErrors([error.message])
    } finally {
      setReading(false)
    }
  }

  return (
    <Card>
      <Card.Body>
        <p>Use the CSV template for column names. Import reads the first worksheet of an Excel file.</p>
        <p>Required columns are {fields.filter(([, , required]) => required).map(([name]) => name).join(', ')}.</p>
        <a href={csvTemplate} download="global-bg-records-template.csv">Download CSV template</a>
        <Form.Group controlId="record-file" className="my-3">
          <Form.Label>CSV or Excel file</Form.Label>
          <Form.Control type="file" accept=".csv,.xlsx" onChange={selectFile} disabled={busy || reading} />
        </Form.Group>
        <Messages errors={errors} success={success} />
        {reading && <p role="status">Reading file…</p>}
        {records.length > 0 && (
          <>
            <p role="status">{records.length} records ready. Showing the first {Math.min(records.length, 10)}.</p>
            <Table responsive size="sm">
              <thead><tr>{previewColumns.map((name) => <th key={name} scope="col">{fieldLabel(name)}</th>)}</tr></thead>
              <tbody>
                {records.slice(0, 10).map((record) => (
                  <tr key={record.record_id}>
                    {previewColumns.map((name) => <td key={name}>{record[name]}</td>)}
                  </tr>
                ))}
              </tbody>
            </Table>
            <Button disabled={busy} onClick={() => save(records, () => setRecords([]))}>
              {busy ? 'Importing…' : `Insert ${records.length} ${records.length === 1 ? 'record' : 'records'}`}
            </Button>
          </>
        )}
      </Card.Body>
    </Card>
  )
}

function ContributorGate({ batch }) {
  const { auth } = getRecordsWriter()
  const [session, setSession] = useState(undefined)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const { data: { subscription } } = auth.onAuthStateChange((_, nextSession) => setSession(nextSession))
    return () => subscription.unsubscribe()
  }, [auth])

  async function authenticate(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const credentials = Object.fromEntries(new FormData(event.currentTarget))
      const { error: signInError } = await auth.signInWithPassword(credentials)
      if (signInError) throw signInError
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setError('')
    try {
      const { error: signOutError } = await auth.signOut({ scope: 'local' })
      if (signOutError) throw signOutError
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  if (session === undefined) return <p role="status">Checking sign-in…</p>
  return (
    <>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {session ? (
        <>
          <div className="d-flex align-items-center gap-3 mb-3">
            <span>{session.user.email}</span>
            <Button variant="outline-secondary" size="sm" onClick={signOut} disabled={busy}>Sign out</Button>
          </div>
          {session.user.app_metadata?.bg_records_contributor === true ? (
            batch ? <BatchImport /> : <SingleRecord />
          ) : <Alert variant="warning">This account needs contributor access to insert records.</Alert>}
        </>
      ) : (
        <Form onSubmit={authenticate} className="col-md-6 col-lg-4">
          <p>Sign in with your contributor account.</p>
          <fieldset disabled={busy}>
            <Form.Group controlId="contributor-email" className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" autoComplete="username" required />
            </Form.Group>
            <Form.Group controlId="contributor-password" className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" autoComplete="current-password" required />
            </Form.Group>
            <Button type="submit">{busy ? 'Signing in…' : 'Sign in'}</Button>
          </fieldset>
        </Form>
      )}
    </>
  )
}

export default function RecordEntry({ batch = false }) {
  return isGlobalBgTable
    ? <ContributorGate batch={batch} />
    : <Alert variant="warning">Record entry requires the public.global_bg_records table.</Alert>
}
