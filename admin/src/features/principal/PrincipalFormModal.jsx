import { useCallback, useEffect, useState } from "react";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { principalApi } from "../../lib/api";
import { useNotify } from "../../context/NotificationContext";
import { useFieldErrors } from "../../hooks/useForm";
import { Field, ImageInput } from "../../components/FormFields";
import { FormDialog } from "../../components/Dialogs";

const toForm = (data) => ({
  name: data.name || "",
  message: data.message || "",
});

const PrincipalFormModal = ({ isOpen, onClose, principal, onSaved }) => {
  const isEdit = Boolean(principal);
  const notify = useNotify();
  const [values, setValues] = useState(() => toForm({}));
  const [image, setImage] = useState(null);
  const { errors, clear, reset, fail, show } = useFieldErrors();

  useEffect(() => {
    if (isOpen) setValues(toForm(principal || {}));
  }, [isOpen, principal]);

  const set = useCallback((patch) => setValues((prev) => ({ ...prev, ...patch })), []);
  const setField = (name, value) => {
    set({ [name]: value });
    clear(name);
  };

  const handleClose = () => {
    reset();
    setImage(null);
    onClose();
  };

  const handleSubmit = async () => {
    const found = {};
    if (!values.name.trim()) found.name = "Enter the principal's name.";
    if (!values.message.trim()) found.message = "Enter the principal's message.";
    if (Object.keys(found).length) fail(found);

    await principalApi.save({ name: values.name, message: values.message }, image);
    notify.success(isEdit ? "Principal page updated." : "Principal page added.");
    setImage(null);
    await onSaved();
  };

  return (
    <FormDialog
      onFieldErrors={show}
      entity="Principal Page"
      isEdit={isEdit}
      visible={isOpen}
      onHide={handleClose}
      onSubmit={handleSubmit}>
      <Field label="Principal Name" required id="name" error={errors.name}>
        <InputText
          value={values.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="e.g. Dr. Ankush Kansal"
          className="w-full p-2"
        />
      </Field>

      <ImageInput
        currentUrl={principal?.image}
        error={errors.image}
        onChange={(file) => {
          setImage(file);
          clear("image");
        }}
      />

      <Field
        label="Message"
        required
        id="message"
        error={errors.message}
        hint="Leave a blank line between paragraphs.">
        <InputTextarea
          value={values.message}
          onChange={(e) => setField("message", e.target.value)}
          placeholder="Write the principal's message to students and parents."
          rows={12}
          className="w-full p-2"
        />
      </Field>
    </FormDialog>
  );
};

export default PrincipalFormModal;
