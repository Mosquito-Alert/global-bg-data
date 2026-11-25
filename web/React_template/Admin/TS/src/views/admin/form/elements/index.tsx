import PageBreadcrumb from '@/components/PageBreadcrumb'
import Icon from '@/components/wrappers/Icon'
import { Link } from 'react-router'
import { Card, CardBody, CardHeader, CardTitle, Col, Container, Row } from 'react-bootstrap'
import ChecksRadiosSwitches from './components/ChecksRadiosSwitches'
import FloatingLabels from './components/FloatingLabels'
import InputGroups from './components/InputGroups'
import InputSizes from './components/InputSizes'
import InputTextFieldType from './components/InputTextFieldType'
import InputType from './components/InputType'


const Page = () => {
  return (
    <>
      <PageBreadcrumb title="Basic Elements" subtitle="Forms" />
      <Container fluid="xxl">
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <CardTitle as="h4">Examples</CardTitle>
              </CardHeader>

              <CardBody>
                <p className="text-muted mb-2">Examples and usage guidelines for form control styles, layout options, and custom components for creating a wide variety of forms.</p>

                <Link className="btn btn-link p-0 fw-semibold" to="https://getbootstrap.com/docs/5.3/forms/overview/" target="_blank">
                  Elements on React Bootstrap
                  <Icon icon="chevron-right" className="ms-1"></Icon>
                </Link>
              </CardBody>
            </Card>
            <InputTextFieldType />

            <InputType />

            <InputGroups />

            <FloatingLabels />

            <InputSizes />

            <ChecksRadiosSwitches />
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default Page
