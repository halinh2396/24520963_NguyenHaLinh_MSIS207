import { createContext, useContext, useState } from 'react'

const FormContext = createContext(null)

export function FormProvider({ children }) {
  const [submittedData, setSubmittedData] = useState(null)

  function submitForm(data) {
    setSubmittedData(data)
  }

  function resetForm() {
    setSubmittedData(null)
  }

  return (
    <FormContext.Provider value={{ submittedData, submitForm, resetForm }}>
      {children}
    </FormContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useFormContext() {
  const context = useContext(FormContext)
  if (!context) {
    throw new Error('useFormContext must be used within a FormProvider')
  }
  return context
}
