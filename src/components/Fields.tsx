function FieldLabel({ label }: { label: string }) {
  return (
    <span className="block text-sm font-medium">
      {label}
      <span className="ml-2 font-normal text-stone-600">Required</span>
    </span>
  );
}

type SelectFieldProps = {
  id: string;
  label: string;
  hint?: string;
  value: string;
  includeBlank?: boolean;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
};

export function SelectField({
  id,
  label,
  hint,
  value,
  includeBlank = true,
  options,
  onChange,
}: SelectFieldProps) {
  return (
    <label htmlFor={id} className="block">
      <FieldLabel label={label} />
      {hint !== undefined && <span className="mt-1 block text-sm text-stone-600">{hint}</span>}
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-stone-300 bg-white px-3 py-2 focus-visible:border-stone-900 focus-visible:outline-none"
      >
        {includeBlank && <option value="">Choose</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

type NumberFieldProps = {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
};

export function NumberField({ id, label, hint, value, onChange }: NumberFieldProps) {
  return (
    <label htmlFor={id} className="block">
      <FieldLabel label={label} />
      <span className="mt-1 block text-sm text-stone-600">{hint}</span>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^\d]/g, ""))}
        className="mt-2 w-full rounded-md border border-stone-300 bg-white px-3 py-2 focus-visible:border-stone-900 focus-visible:outline-none"
      />
    </label>
  );
}

type CheckboxGroupProps = {
  legend: string;
  note: string;
  hint: string;
  options: Array<{ value: string; label: string }>;
  selected: string[];
  onChange: (value: string, checked: boolean) => void;
};

export function CheckboxGroup({ legend, note, hint, options, selected, onChange }: CheckboxGroupProps) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">
        {legend}
        <span className="ml-2 font-normal text-stone-600">{note}</span>
      </legend>
      <span className="mt-1 block text-sm text-stone-600">{hint}</span>
      <div className="mt-2 space-y-2">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={(event) => onChange(option.value, event.target.checked)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
