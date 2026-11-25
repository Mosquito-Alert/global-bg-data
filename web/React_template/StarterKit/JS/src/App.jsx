import { Alert, Container } from 'react-bootstrap'
import { configurationError } from '@/lib/supabase'
import RecordsTable from '@/views/records/RecordsTable'

export default function App() {
  return (
    <>
      <header className="border-bottom bg-white">
        <Container fluid="xxl" className="px-3 px-lg-4 py-3">
          <span className="fw-bold text-body-emphasis fs-5">Global BG Data</span>
        </Container>
      </header>
      <Container as="main" fluid="xxl" className="px-3 px-lg-4 py-4 py-lg-5">
        <h1 className="h3 mb-3">Mosquito trapping records</h1>
        {configurationError ? (
          <Alert variant="warning" className="mb-0">
            <p className="fw-semibold mb-1">Supabase setup required</p>
            <p className="mb-0">{configurationError}</p>
          </Alert>
        ) : (
          <RecordsTable />
        )}
      </Container>
    </>
  )
}
