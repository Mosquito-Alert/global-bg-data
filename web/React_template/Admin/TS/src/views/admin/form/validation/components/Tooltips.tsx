import Icon from '@/components/wrappers/Icon'
import { Link } from 'react-router'
import { useState } from 'react'
import { Button, Card, CardBody, CardHeader, CardTitle, Col, Form, FormCheck, FormControl, FormGroup, FormLabel, InputGroup } from 'react-bootstrap'
import Feedback from 'react-bootstrap/esm/Feedback'
import InputGroupText from 'react-bootstrap/esm/InputGroupText'

const Tooltips = () => {
  const [validated, setValidated] = useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget
    if (!form.checkValidity()) {
      event.preventDefault()
      event.stopPropagation()
    }

    setValidated(true)
  }
  return (
    <>
      <Card>
        <CardHeader className="justify-content-between">
          <CardTitle as="h4">Tooltips</CardTitle>
          <Link to="https://getbootstrap.com/docs/5.3/forms/validation/#tooltips" target="_blank" className="icon-link icon-link-hover link-secondary link-underline-secondarlink-secondary link-underline-opacity-25 fw-semibold">
            View Docs
            <Icon icon="arrow-right" className="bi align-middle fs-lg"></Icon>
          </Link>
        </CardHeader>
        <CardBody>
          <Form className="row g-3" noValidate validated={validated} onSubmit={handleSubmit}>
            <Col md={4}>
              <FormGroup className="position-relative">
                <FormLabel>First Name</FormLabel>
                <FormControl required type="text" placeholder="Emily" defaultValue="Emily" />
                <Feedback tooltip>Looks good!</Feedback>
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup className="position-relative">
                <FormLabel>Last Name</FormLabel>
                <FormControl required type="text" placeholder="Chen" defaultValue="Chen" />
                <Feedback tooltip>Looks good!</Feedback>
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup className="position-relative">
                <FormLabel>Stanford ID</FormLabel>
                <InputGroup hasValidation>
                  <InputGroupText id="inputGroupPrepend">@</InputGroupText>
                  <FormControl type="text" placeholder="SU1234567" aria-describedby="inputGroupPrepend" required />
                  <Feedback type="invalid" tooltip>
                    Please enter a valid Stanford ID.
                  </Feedback>
                </InputGroup>
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup className="position-relative">
                <FormLabel>City</FormLabel>
                <FormControl required type="text" placeholder="Palo Alto" defaultValue="Palo Alto" />
              </FormGroup>
            </Col>
            <Col md={3}>
              <FormGroup className="position-relative">
                <FormLabel>Department</FormLabel>
                <Form.Select id="studentDepartment" required>
                  <option value="" disabled>
                    Choose...
                  </option>
                  <option>Computer Science</option>
                  <option>Engineering</option>
                  <option>Biology</option>
                  <option>Economics</option>
                  <option>Psychology</option>
                </Form.Select>
                <Feedback type="invalid" tooltip>
                  Please select your department.
                </Feedback>
              </FormGroup>
            </Col>
            <Col md={3}>
              <FormGroup className="position-relative">
                <FormLabel>ZIP Code</FormLabel>
                <FormControl type="text" placeholder="94305" required />
                <Feedback type="invalid" tooltip>
                  Please provide a valid ZIP code.
                </Feedback>
              </FormGroup>
            </Col>
            <Col xs={12}>
              <FormGroup>
                <FormCheck
                  required
                  label="I confirm my enrollment at Stanford
                        University."
                  feedback="You must confirm before submitting."
                  feedbackType="invalid"
                  feedbackTooltip
                />
              </FormGroup>
            </Col>
            <Col xs={12}>
              <Button variant="primary" type="submit">
                <Icon icon="users-group" className="me-2" /> Submit Enrollment
              </Button>
            </Col>
          </Form>
        </CardBody>
      </Card>
    </>
  )
}

export default Tooltips
