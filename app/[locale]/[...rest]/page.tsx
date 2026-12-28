import { notFound } from 'next/navigation'

/** Every address no other route answers, so the "not found" page speaks the visitor's language. */
export default function UnknownPage() {
  notFound()
}
