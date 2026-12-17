import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

export default function AuthField({ label, type = 'text', error, hint, ...input }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className="floor-auth-field">
      <label htmlFor={id}>{label}</label>
      <div className={isPassword ? 'floor-auth-password' : undefined}>
        <input
          {...input}
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + '-error' : hint ? id + '-hint' : undefined}
        />
        {isPassword && (
          <button type="button" aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        )}
      </div>
      {error ? <p id={id + '-error'} className="floor-auth-field-error" role="alert">{error}</p> : hint && <small id={id + '-hint'}>{hint}</small>}
    </div>
  )
}
