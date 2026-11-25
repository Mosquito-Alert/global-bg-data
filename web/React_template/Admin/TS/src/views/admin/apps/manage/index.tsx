import PageBreadcrumb from '@/components/PageBreadcrumb'
import Icon from '@/components/wrappers/Icon'
import { Link } from 'react-router'
import { Col, Container, Row } from 'react-bootstrap'
import AuthorizedAppCard from './components/AuthorizedAppCard'
import { authorizedAppData, integrationData } from './components/data'
import IntegrationCard from './components/IntegrationCard'


const Page = () => {
  return (
    <>
      <PageBreadcrumb title="Manage Apps" subtitle="Apps" />
      <Container fluid="xxl">
        <Row>
          <Col xs={12}>
            <h5 className="mb-1 fs-lg">Authorized Apps</h5>
            <p className="text-muted">
              You’re currently using&nbsp;
              <strong>3 of 3</strong>&nbsp;free integrations. Upgrade to&nbsp;
              <Link to="" className="text-decoration-underline">
                PRO
              </Link>
              &nbsp; to unlock more integrations and supercharge your workflow.
            </p>
          </Col>
        </Row>
        <Row>
          {authorizedAppData.map((app, idx) => (
            <Col md={4} key={idx}>
              <AuthorizedAppCard app={app} />
            </Col>
          ))}
        </Row>
        <Row className="my-3">
          <Col xs={12}>
            <h5 className="mb-1 fs-lg">Explore More Integrations</h5>
            <p className="text-muted mb-3">Discover over 200 integrations to enhance your workflow</p>
          </Col>
        </Row>
        <Row>
          {integrationData.map((item, idx) => (
            <Col md={4} key={idx}>
              <IntegrationCard integration={item} />
            </Col>
          ))}
          <Col xs={12} className="mb-3">
            <nav>
              <ul className="pagination pagination-boxed pagination-rounded justify-content-center">
                <li className="page-item">
                  <Link className="page-link" to="" aria-label="Previous">
                    <Icon icon="chevron-left" className="align-middle fs-lg" />
                  </Link>
                </li>
                <li className="page-item">
                  <Link className="page-link" to="">
                    1
                  </Link>
                </li>
                <li className="page-item active">
                  <Link className="page-link" to="">
                    2
                  </Link>
                </li>
                <li className="page-item">
                  <Link className="page-link" to="">
                    3
                  </Link>
                </li>
                <li className="page-item">
                  <Link className="page-link" to="">
                    4
                  </Link>
                </li>
                <li className="page-item">
                  <Link className="page-link" to="">
                    5
                  </Link>
                </li>
                <li className="page-item">
                  <Link className="page-link" to="" aria-label="Next">
                    <Icon icon="chevron-right" className="align-middle fs-lg" />
                  </Link>
                </li>
              </ul>
            </nav>
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default Page
