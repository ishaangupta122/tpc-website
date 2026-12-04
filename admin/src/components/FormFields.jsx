import { Calendar } from "primereact/calendar";
import { Plus, Trash2, FileUp } from "lucide-react";
import { InputTextarea } from "primereact/inputtextarea";
import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { IMAGE_ACCEPT, MAX_IMAGE_MB, checkImage } from "../lib/constants";

const toDate = (iso) => {
  const [year, month, day] = (iso || "").split("-").map(Number);
  return year ? new Date(year, month - 1, day) : null;
};
const toIso = (date) =>
  date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    : "";

export const DateInput = ({ value, onChange, placeholder = "Select a date", name }) => (
  <Calendar
    inputId={name}
    value={toDate(value)}
    onChange={(e) => onChange(toIso(e.value))}
    dateFormat="dd M yy"
    placeholder={placeholder}
    showIcon
    showButtonBar
    showOtherMonths={false}
    monthNavigator
    yearNavigator
    yearRange={`${new Date().getFullYear() - 60}:${new Date().getFullYear() + 5}`}
    readOnlyInput
    appendTo={document.body}
    className="w-full"
    inputClassName="w-full cursor-pointer p-2"
  />
);

export const Field = ({ label, required, hint, id, error, children }) => (
  <div id={id ? `field-${id}` : undefined} className={error ? "field-error" : undefined}>
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {required && "*"}
    </label>
    {children}
    {error ? (
      <p role="alert" className="mt-1 text-sm text-red-600">
        {error}
      </p>
    ) : (
      hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>
    )}
  </div>
);

export const FormSection = ({ title, note, action, children }) => (
  <section>
    <div className="flex items-end justify-between gap-3">
      <div>
        <h3 className="block text-sm font-medium text-gray-700">{title}</h3>
        {note && <p className="mt-0.5 text-xs text-gray-500">{note}</p>}
      </div>
      {action}
    </div>
    <div className="mt-2">{children}</div>
  </section>
);

export const GroupCard = ({ id, title, actions, error, children }) => (
  <div
    id={id}
    className={`overflow-hidden rounded-lg border bg-white ${
      error ? "border-red-400 ring-1 ring-red-200" : "border-gray-300"
    }`}>
    <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-emerald-50 px-3 py-2">
      <span className="text-sm font-medium text-emerald-900">{title}</span>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </div>
    <div className="p-4">
      {error && (
        <p role="alert" className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {children}
    </div>
  </div>
);

export const RemoveButton = ({ onClick, label = "Remove" }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50">
    <Trash2 size={13} /> {label}
  </button>
);

export const AddButton = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-800 px-3 py-1.5 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-800 hover:text-white">
    <Plus size={14} /> {children}
  </button>
);

export const HtmlEditor = ({ value, onChange, label = "HTML content" }) => {
  const loadFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const doc = new DOMParser().parseFromString(await file.text(), "text/html");
    onChange(doc.body.innerHTML.trim());
  };
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <InputTextarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={9}
        className="w-full p-3 font-mono text-xs"
        placeholder="<h2>Heading</h2><p>Your content...</p>"
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-emerald-800 px-4 py-2 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-800 hover:text-white">
          <FileUp size={16} />
          Load from .html file
          <input type="file" accept=".html,.htm,text/html" onChange={loadFile} className="hidden" />
        </label>
        <span className="text-xs text-gray-500">
          Scripts, inline styles and classes are removed; the site&apos;s fonts and colours apply.
        </span>
      </div>
    </div>
  );
};

export const ImageInput = ({ label = "Image", required, currentUrl, onChange, error }) => {
  const [pickError, setPickError] = useState("");

  const handleChange = (event) => {
    const file = event.target.files[0] || null;
    const problem = file ? checkImage(file) : "";
    setPickError(problem);
    if (problem) event.target.value = "";
    onChange(problem ? null : file);
  };

  return (
    <Field
      label={label}
      required={required && !currentUrl}
      id="image"
      error={pickError || error}
      hint={`JPG or PNG, up to ${MAX_IMAGE_MB} MB.`}>
      {currentUrl && (
        <div className="h-48 w-1/2 mb-4">
          <img
            src={currentUrl}
            alt={label}
            className="h-full w-full border border-neutral-300 object-cover rounded-md"
          />
        </div>
      )}
      <InputText
        type="file"
        name="image"
        accept={IMAGE_ACCEPT}
        onChange={handleChange}
        className="w-full p-2"
      />
    </Field>
  );
};

export const RowListEditor = ({
  title,
  columns,
  rows,
  onChange,
  errors = {},
  idPrefix = "row",
}) => {
  const emptyRow = () => Object.fromEntries(columns.map(({ key }) => [key, ""]));
  const setCell = (index, key, value) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
        <AddButton onClick={() => onChange([...rows, emptyRow()])}>Add entry</AddButton>
      </div>

      {rows.length === 0 ? (
        <p className="mt-3 rounded-md border border-dashed border-gray-300 py-4 text-center text-xs text-gray-500">
          No entries yet.
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {rows.map((row, index) => (
            <GroupCard
              key={index}
              id={`${idPrefix}-${index}`}
              title={`Entry ${index + 1}`}
              error={errors[index]}
              actions={
                <RemoveButton onClick={() => onChange(rows.filter((_, i) => i !== index))} />
              }>
              <div className="grid gap-3 sm:grid-cols-2">
                {columns.map(({ key, label, placeholder, wide }) => (
                  <div key={key} className={`flex flex-col gap-1 ${wide ? "sm:col-span-2" : ""}`}>
                    <label className="text-sm font-medium text-gray-700">{label}</label>
                    <InputText
                      value={row[key] || ""}
                      onChange={(e) => setCell(index, key, e.target.value)}
                      placeholder={placeholder}
                      className="w-full p-2"
                    />
                  </div>
                ))}
              </div>
            </GroupCard>
          ))}
        </div>
      )}
    </div>
  );
};
