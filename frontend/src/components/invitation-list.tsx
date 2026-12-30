import Button from 'react-bootstrap/Button';
import ListGroup from 'react-bootstrap/ListGroup';
import type { Schemas } from '@/api/client';
import { formatDate } from '@/format-date';

interface InvitationListProps {
  invitations: Schemas['InvitationDto'][];
  isRevoking: boolean;
  onRevoke: (id: string) => void;
}

export function InvitationList({
  invitations,
  isRevoking,
  onRevoke,
}: InvitationListProps) {
  if (invitations.length === 0) {
    return <p>You have no pending invitations.</p>;
  }
  return (
    <ListGroup as="ul">
      {invitations.map(({ id, email, createdAt, expiresAt }) => (
        <ListGroup.Item
          as="li"
          key={id}
          className="d-flex align-items-center gap-3"
        >
          <div className="me-auto text-break">
            {email ?? 'Anyone with the link'}
            <div className="small text-body-secondary">
              Created on {formatDate(createdAt)}, valid until{' '}
              {formatDate(expiresAt)}
            </div>
          </div>
          <Button
            variant="outline-danger"
            size="sm"
            disabled={isRevoking}
            onClick={() => onRevoke(id)}
          >
            Revoke
          </Button>
        </ListGroup.Item>
      ))}
    </ListGroup>
  );
}
