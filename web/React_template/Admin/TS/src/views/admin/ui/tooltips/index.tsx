import PageBreadcrumb from '@/components/PageBreadcrumb'
import Icon from '@/components/wrappers/Icon'
import { Link } from 'react-router'
import { Card, CardBody, CardHeader, CardTitle, Col, Container, Row } from 'react-bootstrap'
import { BasicTooltips, ColorTooltips, DisabledElements, FourDirections, HoverElements, HTMLTags } from './components/Tooltip'


const Page = () => {
  return (
    <>
      <PageBreadcrumb title="Tooltips" subtitle="UI" />
      <Container fluid="xxl">
        <Row>
          <Col xs={12}>
            <Card>
              <CardHeader>
                <CardTitle as="h4">Examples</CardTitle>
              </CardHeader>

              <CardBody>
                <p className="text-muted mb-2">Documentation and examples for adding custom Bootstrap tooltips with CSS and JavaScript using CSS3 for animations and data-bs-attributes for local title storage.</p>

                <Link className="btn btn-link p-0 fw-semibold" to="https://getbootstrap.com/docs/5.3/components/tooltips/" target="_blank">
                  Tooltips on Bootstrap
                  <Icon icon="chevron-right" className="ms-1"></Icon>
                </Link>
              </CardBody>
            </Card>
          </Col>
          <Col xl={6}>
            <BasicTooltips />
            <DisabledElements />
            <HoverElements />
          </Col>
          <Col xl={6}>
            <FourDirections />
            <HTMLTags />
            <ColorTooltips />
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default Page
