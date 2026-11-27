/**
 * FormDivider — "or continue with" separator bar between the form and
 * social auth buttons. Accepts custom text via `text` prop.
 */
const FormDivider = ({ text = 'or continue with' }) => (
  <div className="form-divider" role="separator" aria-label={text}>
    <span className="form-divider__line" aria-hidden="true" />
    <span className="form-divider__text" aria-hidden="true">
      {text}
    </span>
    <span className="form-divider__line" aria-hidden="true" />
  </div>
)

export default FormDivider
