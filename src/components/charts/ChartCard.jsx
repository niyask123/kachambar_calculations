import { Card } from '@heroui/react'

export default function ChartCard({
  title,
  description,
  children,
  footer,
  className = '',
  height = 320,
}) {
  return (
    <Card className={`w-full ${className}`} variant="default">
      <Card.Header className="pb-0">
        <Card.Title className="text-base font-semibold">{title}</Card.Title>
        {description && (
          <Card.Description className="text-sm">{description}</Card.Description>
        )}
      </Card.Header>
      <Card.Content className="pt-4">
        <div
          className="chart-card-body"
          style={{ '--chart-height': `${height}px` }}
        >
          {children}
        </div>
      </Card.Content>
      {footer && <Card.Footer className="pt-0">{footer}</Card.Footer>}
    </Card>
  )
}
