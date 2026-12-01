// Componente Select reutilizable
import { useId } from "react";
import { ChevronDown } from "lucide-react";

export default function Select({
  label,
  name,
  value,
  error,
  onChange,
  options = [],
  htmlFor,
  variant = "primary",
  placeholder = "Seleccione una opción",
  disabled = false,
}) {
  const fieldId = useId();
  const isCreate = variant === "create";
  const id = htmlFor ?? fieldId;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={isCreate ? "form-field-create" : "w-[320px]"}>
      {label && (
        <label
          htmlFor={id}
          className={`block text-caption ${isCreate ? "mb-1" : "mb-0"} ${error ? "text-danger-emphasis" : "text-text-primary"}`}
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={onChange}
          name={name}
          disabled={disabled}
          className={`appearance-none pr-11 transition-colors forced-colors:appearance-auto
            enabled:hover:border-border-hover focus:outline-hidden enabled:focus:border-focus-ring
            aria-invalid:border-error enabled:aria-invalid:hover:border-error enabled:aria-invalid:focus:border-error
            ${isCreate ? "form-field-create-control" : "w-full h-12 rounded-md border border-border pl-4"}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
        >
          <option value="">{placeholder}</option>

          {options.map((option) => {
            const optionValue = option.value ?? option.id;

            return (
              <option key={optionValue} value={optionValue}>
                {option.label}
              </option>
            );
          })}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-text-secondary forced-colors:hidden" />
      </div>

      {error && <p id={errorId} className="text-caption text-danger-emphasis place-self-start">{error}</p>}
    </div>
  );
}
