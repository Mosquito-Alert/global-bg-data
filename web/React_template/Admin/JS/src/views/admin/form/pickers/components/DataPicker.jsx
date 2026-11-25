import Flatpickr from '@/components/wrappers/Flatpickr'
import Icon from '@/components/wrappers/Icon'
import { useState } from 'react'
import { Alert, Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router'
const DataPicker = () => {
  const [show, setShow] = useState(true)
  if (!show) return null
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Date Range Picker</CardTitle>
        </CardHeader>

        <CardBody>
          <p className="text-muted mb-2">A versatile JavaScript component for selecting date ranges, single dates, and times with ease. Perfect for forms and dashboards, it supports calendar views, time pickers, and predefined ranges.</p>

          <Link className="btn btn-link p-0 fw-semibold" to="https://www.daterangepicker.com/" target="_blank">
            Date Range Picker on View Official Website
            <Icon icon="chevron-right" className="ms-1"></Icon>
          </Link>

          <Alert variant="warning" dismissible onClose={() => setShow(false)} className="mb-0 mt-2">
            <strong>Note:</strong> This is a jQuery-based plugin, so you need to include jQuery for it to work.
          </Alert>
        </CardBody>

        <div className="border-top border-dashed"></div>

        <CardBody>
          <DateRange />

          <div className="my-4 border-top border-dashed" />

          <DateRangeWithTime />

          <div className="my-4 border-top border-dashed" />

          <SingleDate />

          <div className="my-4 border-top border-dashed" />

          <TimeOnlyDatePicker />
        </CardBody>
      </Card>
    </>
  )
}
const DateRange = () => {
  return (
    <>
      <Row className="g-3">
        <Col lg={6}>
          <h5>Date Range</h5>
          <p className="text-muted mb-0">Select a custom date range from the calendar.</p>
        </Col>
        <Col lg={6}>
          <Flatpickr
            className="form-control"
            options={{
              dateFormat: 'd/m/Y',
              defaultDate: 'today',
            }}
          />
        </Col>
      </Row>
    </>
  )
}
const DateRangeWithTime = () => {
  return (
    <>
      <Row className="g-3">
        <Col lg={6}>
          <h5>Date Range Picker With Times</h5>
          <p className="text-muted mb-0">Includes both start and end time selection.</p>
        </Col>
        <Col lg={6}>
          <Flatpickr
            className="form-control"
            options={{
              dateFormat: 'd/m h:m K',
              enableTime: true,
              defaultDate: 'today',
            }}
          />
        </Col>
      </Row>
    </>
  )
}
const SingleDate = () => {
  return (
    <>
      <Row className="g-3">
        <Col lg={6}>
          <h5>Single Date Picker</h5>
          <p className="text-muted mb-0">Select a single date (e.g., birthday).</p>
        </Col>
        <Col lg={6}>
          <Flatpickr
            className="form-control"
            options={{
              dateFormat: 'd/m/Y',
              defaultDate: 'today',
            }}
          />
        </Col>
      </Row>
    </>
  )
}
const TimeOnlyDatePicker = () => {
  return (
    <Row className="g-4">
      <Col lg={6}>
        <h5>Predefined Date Ranges</h5>
        <p className="text-muted mb-0">Choose from common ranges like &quot;Last 7 Days&quot;, etc.</p>
      </Col>
      <Col lg={6}>
        <div className="position-relative">
          <Flatpickr
            className="form-control"
            options={{
              dateFormat: 'd/m/Y',
              defaultDate: 'today',
              mode: 'range',
            }}
          />
        </div>
      </Col>
    </Row>
  )
}
export default DataPicker
