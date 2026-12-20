import { FormProvider } from '../context/FormContext.jsx'
import ShowData from '../components/ShowData.jsx'
import SimpleForm from '../components/SimpleForm.jsx'

export default function Sprint2Page() {
  return (
    <FormProvider>
      <div className="sprint2-grid">
        <SimpleForm />
        <ShowData />
      </div>
    </FormProvider>
  )
}
