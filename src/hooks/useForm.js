import { useState, useRef } from 'react'

/**
 * useForm — lightweight generic form state + validation hook.
 *
 * Usage:
 *   const { values, errors, touched, isSubmitting,
 *           handleChange, handleBlur, handleSubmit, reset } =
 *     useForm(initialValues, validators)
 *
 * Validators map: { [fieldName]: (value, allValues) => errorString | null }
 *
 * handleSubmit: call as `<form onSubmit={handleSubmit(onSubmitFn)}>`
 * Validates all fields on submit, shows errors for untouched fields.
 * Calls onSubmitFn(values) only when there are no errors.
 *
 * Reusable for: Login, Register, Profile Settings, AI Tutor input, etc.
 */
const useForm = (initialValues, validatorDefs) => {
  // Keep validators in a ref so they don't cause re-renders
  const validatorsRef = useRef(validatorDefs)
  validatorsRef.current = validatorDefs

  const [values,      setValues]      = useState(initialValues)
  const [errors,      setErrors]      = useState({})
  const [touched,     setTouched]     = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  /** Run all validators against a given values snapshot */
  const runAllValidators = (vals) => {
    const errs = {}
    Object.keys(validatorsRef.current).forEach((field) => {
      const err = validatorsRef.current[field]?.(vals[field], vals)
      if (err) errs[field] = err
    })
    return errs
  }

  /** Handle input / checkbox changes */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    const newValue = type === 'checkbox' ? checked : value

    setValues((prev) => {
      const next = { ...prev, [name]: newValue }

      // Re-validate this field inline if it's already been touched
      if (touched[name]) {
        const err = validatorsRef.current[name]?.(newValue, next)
        setErrors((prevErrors) => {
          const nextErrors = { ...prevErrors }
          if (err) {
            nextErrors[name] = err
          } else {
            delete nextErrors[name]
          }
          return nextErrors
        })
      }

      return next
    })
  }

  /** Mark field as touched and validate on blur */
  const handleBlur = (e) => {
    const { name, value, type, checked } = e.target
    const fieldValue = type === 'checkbox' ? checked : value

    setTouched((prev) => ({ ...prev, [name]: true }))

    setValues((prev) => {
      const err = validatorsRef.current[name]?.(fieldValue, prev)
      setErrors((prevErrors) => {
        const nextErrors = { ...prevErrors }
        if (err) {
          nextErrors[name] = err
        } else {
          delete nextErrors[name]
        }
        return nextErrors
      })
      return prev
    })
  }

  /**
   * Returns a form onSubmit handler.
   * Usage: <form onSubmit={handleSubmit(mySubmitFn)}>
   */
  const handleSubmit = (onSubmit) => (e) => {
    e.preventDefault()

    // Touch every field so errors become visible
    const allTouched = Object.keys(initialValues).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {}
    )
    setTouched(allTouched)

    const errs = runAllValidators(values)
    setErrors(errs)

    if (Object.keys(errs).length === 0) {
      setIsSubmitting(true)
      Promise.resolve(onSubmit(values)).finally(() => {
        setIsSubmitting(false)
      })
    }
  }

  /** Reset form to initial state */
  const reset = () => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
    setIsSubmitting(false)
  }

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
  }
}

export default useForm
