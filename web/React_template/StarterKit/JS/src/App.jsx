import { Alert, Container, Nav } from 'react-bootstrap'
import { HashRouter, NavLink, Route, Routes } from 'react-router'
import { configurationError } from '@/lib/supabase'
import RecordEntry from '@/views/records/RecordEntry'
import RecordsTable from '@/views/records/RecordsTable'

function RecordsPage({ title, children }) {
  return (
    <>
      <h1 className="h3 mb-3">{title}</h1>
      {configurationError ? (
        <Alert variant="warning" className="mb-0">
          <p className="fw-semibold mb-1">Supabase setup required</p>
          <p className="mb-0">{configurationError}</p>
        </Alert>
      ) : children}
    </>
  )
}

export default function App() {
  return (
    <HashRouter>
      <header className="border-bottom bg-white">
        <Container fluid="xxl" className="px-3 px-lg-4 py-3 d-flex flex-wrap align-items-center gap-3">
          <span className="fw-bold text-body-emphasis fs-5">Global BG Data</span>
          <Nav as="nav" aria-label="Records navigation" variant="pills">
            <NavLink className="nav-link" to="/" end>Browse records</NavLink>
            <NavLink className="nav-link" to="/records/new">Add record</NavLink>
            <NavLink className="nav-link" to="/records/import">Import records</NavLink>
          </Nav>
        </Container>
      </header>
      <Container as="main" fluid="xxl" className="px-3 px-lg-4 py-4 py-lg-5">
        <Routes>
          <Route path="/" element={<RecordsPage title="Mosquito trapping records"><RecordsTable /></RecordsPage>} />
          <Route path="/records/new" element={<RecordsPage title="Add record"><RecordEntry key="single" /></RecordsPage>} />
          <Route path="/records/import" element={<RecordsPage title="Import records"><RecordEntry key="batch" batch /></RecordsPage>} />
        </Routes>
      </Container>
    </HashRouter>
  )
}
