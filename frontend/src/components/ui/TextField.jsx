import { forwardRef, useId } from 'react';
import './TextField.css';
export const TextField = forwardRef(function TextField({ label, trailing, error, id, ...rest }, ref) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="field">
      <label htmlFor={inputId} className="field__label">
        {label}
      </label>
      <div className={`field__control ${error ? 'has-error' : ''}`}>
        <input ref={ref} id={inputId} aria-invalid={!!error} {...rest} />
        {trailing && <span className="field__trailing">{trailing}</span>}
      </div>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});
