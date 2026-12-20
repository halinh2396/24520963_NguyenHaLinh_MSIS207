import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import InputField from '../InputField.jsx'
import ShowData from '../ShowData.jsx'
import SimpleForm from '../SimpleForm.jsx'
import { FormProvider } from '../../context/FormContext.jsx'

describe('Sprint 2 — Synchronous Form Validation, InputField & ShowData', () => {
  it('InputField wires useId(), aria-invalid, aria-describedby, role="alert", and forwards ...props', () => {
    const handleChange = () => {}
    render(
      <InputField
        label="Email UIT"
        name="email"
        type="email"
        value="invalid"
        onChange={handleChange}
        placeholder="24520963@gm.uit.edu.vn"
        error="Email không hợp lệ"
      />,
    )

    const input = screen.getByLabelText(/Email UIT/i)
    expect(input).toHaveAttribute('type', 'email')
    expect(input).toHaveAttribute('placeholder', '24520963@gm.uit.edu.vn')
    expect(input).toHaveValue('invalid')
    expect(input).toHaveAttribute('aria-invalid', 'true')

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Email không hợp lệ')
    expect(input.getAttribute('aria-describedby')).toBe(alert.id)
    expect(input.id).toBeTruthy()
  })

  it('validates synchronously including cross-field password confirmation without useEffect', () => {
    render(
      <FormProvider>
        <SimpleForm />
        <ShowData />
      </FormProvider>,
    )

    const nameInput = screen.getByLabelText(/Họ và tên/i)
    const emailInput = screen.getByLabelText(/Email/i)
    const passwordInput = screen.getByLabelText(/^Mật khẩu$/i)
    const confirmInput = screen.getByLabelText(/Xác nhận mật khẩu/i)
    const submitBtn = screen.getByRole('button', { name: /Gửi thông tin/i })

    // Default sample has empty password, so form is invalid synchronously
    expect(nameInput).toHaveValue('Nguyen Ha Linh')
    expect(emailInput).toHaveValue('24520963@gm.uit.edu.vn')
    expect(submitBtn).toBeDisabled()

    // Mismatched passwords trigger cross-field error synchronously
    fireEvent.change(passwordInput, { target: { value: 'Secret123' } })
    fireEvent.change(confirmInput, { target: { value: 'Secret999' } })

    expect(confirmInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(/Mật khẩu xác nhận không khớp/i)).toBeInTheDocument()
    expect(submitBtn).toBeDisabled()

    // Matching passwords make form valid synchronously and ShowData renders <dl>/<dt>/<dd> on submit
    fireEvent.change(confirmInput, { target: { value: 'Secret123' } })
    expect(submitBtn).not.toBeDisabled()

    fireEvent.click(submitBtn)

    const dl = document.querySelector('dl.submitted-data')
    expect(dl).toBeInTheDocument()
    const dts = Array.from(dl.querySelectorAll('dt')).map((el) => el.textContent)
    const dds = Array.from(dl.querySelectorAll('dd')).map((el) => el.textContent)
    expect(dts.length).toBeGreaterThanOrEqual(2)
    expect(dds.some((text) => text.includes('Nguyen Ha Linh'))).toBe(true)
    expect(dds.some((text) => text.includes('24520963@gm.uit.edu.vn'))).toBe(true)
  })
})
