import { useEffect, useId, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Field } from "./FormFields";

export const FormDialog = ({
  entity,
  isEdit = false,
  header = isEdit ? `Update ${entity}` : `Add New ${entity}`,
  visible,
  onHide,
  onSubmit,
  onFieldErrors,
  submitLabel = isEdit ? `Update ${entity}` : `Add ${entity}`,
  submittingLabel = isEdit ? "Updating..." : "Adding...",
  submitClassName = isEdit ? "p-button-warning" : "p-button-success",
  width = DIALOG_WIDTH,
  children,
}) => {
  const formId = useId();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) setError("");
  }, [visible]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await onSubmit();
      onHide();
    } catch (err) {
      const onField = err.fields && onFieldErrors?.(err.fields);
      if (!err.silent && !onField)
        setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <div className="flex justify-end gap-3 pt-1">
      <Button
        type="button"
        label="Cancel"
        outlined
        severity="secondary"
        onClick={onHide}
        disabled={submitting}
      />
      <Button
        type="submit"
        form={formId}
        label={submitting ? submittingLabel : submitLabel}
        className={submitClassName}
        disabled={submitting}
      />
    </div>
  );

  return (
    <Dialog
      header={header}
      visible={visible}
      onHide={onHide}
      footer={footer}
      draggable={false}
      style={{ width, maxWidth: "96vw" }}
      breakpoints={{ "960px": "94vw" }}>
      <form id={formId} className="space-y-5" onSubmit={handleSubmit}>
        {children}
        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
};

export const ViewDialog = ({ header, visible, onHide, fields, extra, width = DIALOG_WIDTH }) => (
  <Dialog
    header={header}
    visible={visible}
    onHide={onHide}
    style={{ width, maxWidth: "96vw" }}
    draggable={false}
    breakpoints={{ "960px": "94vw" }}>
    <div className="space-y-4">
      {fields.map(({ label, value, type = "text" }) => (
        <Field key={label} label={label}>
          {type === "image" ? (
            <div className="h-48 w-1/2 mb-4">
              <img
                src={value}
                alt={label}
                className="h-full w-full border border-neutral-300 object-cover rounded-md"
              />
            </div>
          ) : type === "textarea" ? (
            <InputTextarea value={value ?? ""} rows={5} cols={50} readOnly className="w-full p-2" />
          ) : (
            <InputText value={value ?? ""} readOnly className="w-full p-2" />
          )}
        </Field>
      ))}
      {extra}
      <div className="flex justify-end">
        <Button type="button" label="Close" className="p-button-danger" onClick={onHide} />
      </div>
    </div>
  </Dialog>
);

export const DIALOG_WIDTH = "min(1000px, 94vw)";
