import { cloneElement } from 'react';

export default function FormField({ id, label, error, showError, children }) {
  const errorId = `${id}-error`;
  const control = cloneElement(children, {
    id,
    'aria-invalid': showError ? 'true' : 'false',
    'aria-describedby': showError ? errorId : undefined,
  });

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {control}
      {showError && <p className="field-error" id={errorId}>{error}</p>}
    </div>
  );
}
