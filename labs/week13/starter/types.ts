export {};

type BorrowRequest = { memberId: number; bookId: number; active: number; limit: number };
type DomainEvent = { kind: 'borrow'; request: BorrowRequest } | { kind: 'return'; loanId: number };
function isBorrowRequest(value: unknown): value is BorrowRequest {
  // TODO: check non-null object, required fields, and safe integer values.
  // IDs and limit must be positive; active must be non-negative.
  return false;
}
function identifier(event: DomainEvent): number {
  return event.kind === 'borrow' ? event.request.bookId : event.loanId;
}
const raw: unknown = JSON.parse('{"memberId":7,"bookId":12,"active":2,"limit":3}');
if (!isBorrowRequest(raw)) throw new Error('Invalid borrow request');
const event: DomainEvent = { kind: 'borrow', request: raw };
console.log(identifier(event));
