import { useId } from 'react'

// Label + input + error. as="textarea" or as="select" changes the input.
export default function Field({ label, error, hint, as: Tag = 'input', children, ...props }) {
  const id = useId()
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-note` : undefined} {...props}>
        {children}
      </Tag>
      {(error || hint) && <small id={`${id}-note`}>{error || hint}</small>}
    </div>
  )
}
