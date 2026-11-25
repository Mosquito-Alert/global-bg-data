
import Icon from '@/components/wrappers/Icon'
import { Button, Card, CardBody, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { AppType } from './data'

const AuthorizedAppCard = ({ app }: { app: AppType }) => {
  const { name, image, description, lastSync, isActive, isFree } = app
  return (
    <Card>
      <CardBody>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="avatar-xl d-block mb-1">
            <span className="avatar-title bg-light bg-opacity-75 rounded">
              <img src={image} alt={`${name} Logo`} height={30} />
            </span>
          </span>
          <div className="form-check form-switch">
            <input className="form-check-input" type="checkbox" checked={isActive} id="ga-toggle" readOnly />
            <label className="visually-hidden" htmlFor="ga-toggle">
              {' '}
              {name}
            </label>
          </div>
        </div>
        <h5 className="card-title mb-1">{name}</h5>
        <p className="card-text text-muted">{description}</p>

        <div className="mb-2">
          {isFree ? (
            <span className="badge badge-label text-bg-light me-2">Free</span>
          ) : (
            <span className="badge badge-label text-bg-warning me-2">
              <Icon icon="medal" className="me-1" />
              Premium
            </span>
          )}

          <span className="badge badge-label text-bg-success">
            <Icon icon="check" />
            Connected
          </span>
        </div>

        <small className="text-muted d-block mb-3">Last Sync: {lastSync}</small>

        <div className="d-flex gap-2">
          <Button variant="outline-danger" className="w-50">
            Remove
          </Button>
          <OverlayTrigger overlay={<Tooltip>View integration details</Tooltip>}>
            <Button variant="outline-primary" className="w-50">
              Details
            </Button>
          </OverlayTrigger>
        </div>
      </CardBody>
    </Card>
  )
}

export default AuthorizedAppCard
