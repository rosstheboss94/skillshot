# Make Operations Idempotent

Use stable identity and observed postconditions to make retries converge after partial failure.

## Example

Reconcile a request identifier with stored work before repeating an external write.
