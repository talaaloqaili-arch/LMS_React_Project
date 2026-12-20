import { useEffect, useState } from 'react'
import { SITE_NAME } from './constants.js'

// The title of the browser tab
export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME
    return () => {
      document.title = SITE_NAME
    }
  }, [title])
}

// The state of a form: the values, the errors, "busy" while it is sent, and "saved" after it.
//   const { input, submit, message, busy } = useForm({ email: '' }, async (form) => { await api.post('/login', form) })
//   <form onSubmit={submit}> <Field label="Email" {...input('email')} /> </form>
export function useForm(startValues, send) {
  const [form, setForm] = useState(startValues)
  const [error, setError] = useState({ message: '', errors: {} })
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setSaved(false)
    setError({ message: '', errors: {} })
    try {
      await send(form)
      setSaved(true)
    } catch (requestError) {
      setError(requestError)
    }
    setBusy(false)
  }

  // What every input needs
  const input = (name) => ({ name, value: form[name], onChange: change, error: error.errors?.[name] })

  // If the error belongs to an input, it shows under the input and not above the form
  const belongsToInput = Object.keys(error.errors ?? {}).some((name) => name in form)

  return { form, change, submit, input, busy, saved, message: belongsToInput ? '' : error.message }
}

const PAGE_SIZE = 5
const MOST_WITHOUT_PAGES = 7

// Shows a list of more than 7 items in pages of 5:
//   const { shown, pages } = usePages(students)
//   {shown.map(...)} <Pagination {...pages} />
// mostWithoutPages: a list this long or shorter has no pages
export function usePages(items, firstItem = 0, mostWithoutPages = MOST_WITHOUT_PAGES) {
  const pageOf = (index) => Math.floor(index / PAGE_SIZE) + 1
  const [chosen, setChosen] = useState(pageOf(firstItem))

  const lastPage = items.length > mostWithoutPages ? Math.ceil(items.length / PAGE_SIZE) : 1
  const page = Math.min(chosen, lastPage) // the list can become shorter after a delete or a search
  const start = (page - 1) * PAGE_SIZE // the index of the first item of this page

  return {
    shown: lastPage === 1 ? items : items.slice(start, start + PAGE_SIZE),
    start,
    showItem: (index) => setChosen(pageOf(index)), // opens the page of this item
    pages: { page, lastPage, onChange: setChosen }, // for <Pagination />
  }
}
