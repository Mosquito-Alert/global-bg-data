import PageBreadcrumb from '@/components/PageBreadcrumb'
import Icon from '@/components/wrappers/Icon'
import { Link } from 'react-router'
import { Card, CardBody, CardHeader, CardTitle, Col, Container, Row } from 'react-bootstrap'
import { CustomPopovers, DisabledPopover, DismissOnPopover, FourDirections, HoverPopovers, SimplePopover } from './components/PopOver'


const Page = () => {
  return (
    <>
      <PageBreadcrumb title="Popovers" subtitle="UI" />
      <Container fluid="xxl">
        <Row>
          <Col lg={12}>
            <Card>
              <CardHeader>
                <CardTitle as="h4">Examples</CardTitle>
              </CardHeader>
              <CardBody>
                <p className="text-muted mb-2">Documentation and examples for adding Bootstrap popovers, like those found in iOS, to any element on your site.</p>
                <Link className="btn btn-link p-0" to="https://getbootstrap.com/docs/5.3/components/popovers/" target="_blank">
                  Popovers on Bootstrap
                  <Icon icon="chevron-right" className="ms-1" />
                </Link>
              </CardBody>
            </Card>
          </Col>
          <Col xl={6}>
            <SimplePopover />
            <HoverPopovers />
            <CustomPopovers />
          </Col>
          <Col xl={6}>
            <DismissOnPopover />
            <FourDirections />
            <DisabledPopover />
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default Page
