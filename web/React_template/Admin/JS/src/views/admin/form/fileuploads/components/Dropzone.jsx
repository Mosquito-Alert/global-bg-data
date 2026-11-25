import Icon from '@/components/wrappers/Icon'
import { useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from 'react-bootstrap'
import { Link } from 'react-router'
import FileUploader from './FileUploader'
const Dropzone = () => {
  const [files, setFiles] = useState([])
  return (
    <>
      <Card>
        <CardHeader className="d-block">
          <CardTitle as="h4" className="mb-1">
            Dropzone
          </CardTitle>
        </CardHeader>

        <CardBody>
          <p className="text-muted mb-2">DropzoneJS is an open source library that provides drag’n’drop file uploads with image previews.</p>

          <Link className="btn btn-link p-0 fw-semibold" to="https://www.dropzone.dev/" target="_blank">
            Dropzone on View Official Website
            <Icon icon="chevron-right" className="ms-1"></Icon>
          </Link>
        </CardBody>
        <CardBody className="pt-0">
          <br />
          <FileUploader
            files={files}
            setFiles={(newFiles) => setFiles(newFiles)}
            accept={{
              'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
            }}
            maxSize={1024 * 1024 * 10}
            maxFileCount={10}
            multiple
          />
        </CardBody>
      </Card>
    </>
  )
}
export default Dropzone
