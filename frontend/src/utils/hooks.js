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

const MOST_WITHOUT_PAGES = 7
const PAGE_SIZE = 5

// Cuts a list of more than 7 items into pages of 5:
//   const { shown, start, pages } = usePages(students)
//   {shown.map(...)} <Pagination {...pages} />
// start: the index of the first shown item. showItem(index) opens the page of this item.
// resetKey: when it changes (a new search or filter), the list goes back to the first page.
export function usePages(items, { resetKey = '', firstItem = 0 } = {}) {
  const pageOf = (index) => Math.floor(Math.max(0, index) / PAGE_SIZE) + 1
  const [current, setCurrent] = useState({ page: pageOf(firstItem), resetKey })

  const lastPage = items.length > MOST_WITHOUT_PAGES ? Math.ceil(items.length / PAGE_SIZE) : 1
  const page = current.resetKey === resetKey ? Math.min(current.page, lastPage) : 1
  const start = (page - 1) * PAGE_SIZE
  const onChange = (next) => setCurrent({ page: next, resetKey })

  return {
    shown: lastPage > 1 ? items.slice(start, start + PAGE_SIZE) : items,
    start,
    pages: { page, lastPage, onChange },
    showItem: (index) => onChange(pageOf(index)),
  }
}
