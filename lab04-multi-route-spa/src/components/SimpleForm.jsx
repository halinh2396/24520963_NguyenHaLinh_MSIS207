import { useState } from 'react'
import { useFormContext } from '../context/FormContext.jsx'
import InputField from './InputField.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateFields(values) {
  const errors = {}

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Họ và tên phải có ít nhất 2 ký tự.'
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Email không đúng định dạng.'
  }

  if (!values.password || values.password.length < 6) {
    errors.password = 'Mật khẩu phải có ít nhất 6 ký tự.'
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Mật khẩu xác nhận không khớp.'
  }

  return errors
}

export default function SimpleForm() {
  const { submitForm } = useFormContext()
  const [values, setValues] = useState({
    fullName: 'Nguyen Ha Linh',
    email: '24520963@gm.uit.edu.vn',
    password: '',
    confirmPassword: '',
  })

  // Synchronous validation directly in render pass (zero useEffect)
  const errors = validateFields(values)
  const isValid = Object.keys(errors).length === 0

  function handleChange(field) {
    return (event) => {
      const nextValue = event.target.value
      setValues((prev) => ({ ...prev, [field]: nextValue }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!isValid) return

    submitForm({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      status: 'Hợp lệ (Đã xác nhận mật khẩu)',
      submittedAt: new Date().toLocaleString('vi-VN'),
    })
  }

  return (
    <form className="simple-form" onSubmit={handleSubmit} noValidate>
      <h2>Sprint 2 — Đăng ký thông tin</h2>

      <InputField
        label="Họ và tên"
        name="fullName"
        type="text"
        value={values.fullName}
        onChange={handleChange('fullName')}
        placeholder="Nguyen Ha Linh"
        error={errors.fullName}
      />

      <InputField
        label="Email"
        name="email"
        type="email"
        value={values.email}
        onChange={handleChange('email')}
        placeholder="24520963@gm.uit.edu.vn"
        error={errors.email}
      />

      <InputField
        label="Mật khẩu"
        name="password"
        type="password"
        value={values.password}
        onChange={handleChange('password')}
        placeholder="Tối thiểu 6 ký tự"
        error={errors.password}
      />

      <InputField
        label="Xác nhận mật khẩu"
        name="confirmPassword"
        type="password"
        value={values.confirmPassword}
        onChange={handleChange('confirmPassword')}
        placeholder="Nhập lại mật khẩu"
        error={errors.confirmPassword}
      />

      <button type="submit" className="btn-primary" disabled={!isValid}>
        Gửi thông tin
      </button>
    </form>
  )
}
