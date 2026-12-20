import { useEffect } from 'react'

// A small message in the corner, like "Sara was blocked". It leaves after 6 seconds.
// message: { text, isError } or null
export default function Toast({ message, setMessage }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 6000)
    return () => clearTimeout(timer)
  }, [message, setMessage])

  return (
    <div className="admin-toast-viewport" role="status">
      {message && <p className={`admin-toast${message.isError ? ' admin-toast-error' : ''}`}>{message.text}</p>}
    </div>
  )
}
