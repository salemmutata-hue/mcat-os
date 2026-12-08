import { Link } from 'react-router-dom'
import { Button, Card, CardBody, EmptyState } from '@/components/ui'

export function NotFound() {
  return (
    <Card>
      <CardBody className="pt-5">
        <EmptyState title="Page not found" action={<Link to="/"><Button variant="secondary">Back to dashboard</Button></Link>}>
          That address does not match any page in MCAT OS.
        </EmptyState>
      </CardBody>
    </Card>
  )
}
