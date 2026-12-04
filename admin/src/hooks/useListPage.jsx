import { useCallback, useState, useMemo } from "react";
import { confirmDialog } from "primereact/confirmdialog";
import { AlertCircle } from "lucide-react";
import { useNotify } from "../context/NotificationContext";
import { matchesSearch } from "../lib/utils";

export const useConfirmDelete = () => {
  const notify = useNotify();

  return useCallback(
    ({ message, onConfirm, successMessage = "Deleted successfully." }) =>
      confirmDialog({
        message,
        header: "Confirm Deletion",
        icon: <AlertCircle size={30} />,
        acceptClassName: "p-button-danger",
        rejectClassName: "p-button-secondary",
        accept: async () => {
          try {
            await onConfirm();
            notify.success(successMessage);
          } catch (error) {
            notify.error(error.message, "Delete failed");
          }
        },
      }),
    [notify]
  );
};

export const useDialogs = () => {
  const [state, setState] = useState({ mode: null, item: null });

  const openAdd = useCallback(() => setState({ mode: "add", item: null }), []);
  const openEdit = useCallback((item) => setState({ mode: "edit", item }), []);
  const openView = useCallback((item) => setState({ mode: "view", item }), []);
  const close = useCallback(() => setState((prev) => ({ ...prev, mode: null })), []);

  return {
    formOpen: state.mode === "add" || state.mode === "edit",
    formItem: state.mode === "add" ? null : state.item,
    viewOpen: state.mode === "view",
    viewItem: state.item,
    openAdd,
    openEdit,
    openView,
    close,
  };
};

export const useListPage = ({
  items,
  remove,
  searchFields,
  filterField,
  itemLabel,
  deletedMessage,
}) => {
  const dialogs = useDialogs();
  const confirmDelete = useConfirmDelete();
  const [search, setSearch] = useState("");
  const [filterValue, setFilterValue] = useState("");

  const searchKey = searchFields.join("|");
  const rows = useMemo(
    () =>
      items.filter(
        (item) =>
          matchesSearch(item, searchKey.split("|"), search) &&
          (!filterField || filterValue === "" || item[filterField] === filterValue)
      ),
    [items, searchKey, search, filterField, filterValue]
  );

  const handleDelete = (item) =>
    confirmDelete({
      message: `Are you sure you want to delete "${itemLabel(item)}" ?`,
      onConfirm: () => remove(item._id),
      successMessage: deletedMessage,
    });

  return { dialogs, search, setSearch, filterValue, setFilterValue, rows, handleDelete };
};
