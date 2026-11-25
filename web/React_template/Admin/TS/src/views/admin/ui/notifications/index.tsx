import PageBreadcrumb from '@/components/PageBreadcrumb'
import Icon from '@/components/wrappers/Icon'
import { Link } from 'react-router'
import { Card, CardBody, CardHeader, CardTitle, Col, Container, Row } from 'react-bootstrap'
import Toast from './components/Toast'


const Page = () => {
  return (
    <>
      <PageBreadcrumb title="Notifications" subtitle="UI" />
      <Container fluid="xxl">
        <Row>
          <Col xs={12}>
            <Card>
              <CardHeader>
                <CardTitle as="h4">Bootstrap Toasts</CardTitle>
              </CardHeader>

              <CardBody>
                <p className="text-muted mb-2">Push notifications to your visitors with a toast, a lightweight and easily customizable alert message.</p>

                <Link className="btn btn-link p-0 fw-semibold" to="https://react-bootstrap.netlify.app/docs/components/toasts" target="_blank">
                  Toasts on React Bootstrap
                  <Icon icon="chevron-right" className="ms-1"></Icon>
                </Link>
              </CardBody>
            </Card>
          </Col>
          <Toast />
        </Row>
      </Container>
    </>
  )
}

export default Page
