import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { SITE_NAME } from './constants.js'

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME
    return () => {
      document.title = SITE_NAME
    }
  }, [title])
}

const noError = { message: '', errors: {} }

// The state of a form that is sent with a thunk. onDone runs only if the request worked.
export function useForm(thunk, startValues, onDone) {
  const dispatch = useDispatch()
  const [form, setForm] = useState(startValues)
  const [error, setError] = useState(noError)
  const [busy, setBusy] = useState(false)

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(noError)
    const result = await dispatch(thunk(form))
    setBusy(false)
    if (thunk.rejected.match(result)) setError(result.payload)
    else onDone?.(result.payload)
  }

  // Everything that an input needs: <Field label="Email" {...input('email')} />
  const input = (name) => ({ name, value: form[name], onChange: change, error: error.errors[name] })

  // A message that does not belong to an input of this form
  const message = Object.keys(error.errors).some((name) => name in form) ? '' : error.message

  return { form, change, submit, input, message, busy }
}
