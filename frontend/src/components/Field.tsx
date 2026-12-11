import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, useId } from 'react';

interface Common {
  label: string;
  error?: string;
}

function Wrapper({ id, label, error, children }: Common & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function errorProps(id: string, error?: string) {
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined };
}

export function Field({ label, error, ...input }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} error={error}>
      <input id={id} className="input" {...errorProps(id, error)} {...input} />
    </Wrapper>
  );
}

export function SelectField({ label, error, children, ...select }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} error={error}>
      <select id={id} className="input" {...errorProps(id, error)} {...select}>
        {children}
      </select>
    </Wrapper>
  );
}
