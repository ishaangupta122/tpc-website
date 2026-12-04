import { useCallback, useMemo } from "react";
import {
  documentsApi,
  placementsApi,
  achievementsApi,
  aicteCoursesApi,
  committeeApi,
  eventsApi,
  facultyApi,
  galleryApi,
  noticesApi,
  successStoriesApi,
} from "../lib/api";
import { createResourceContext, useCrudState, createCrudContext } from "./createStore";

export const { Provider: DocumentsProvider, useResource: useDocuments } = createResourceContext(
  "Documents",
  () => {
    const { items, loading, error, refresh, ensureLoaded } = useCrudState(documentsApi.list);

    const create = useCallback(
      async ({ section, title }, file) => {
        await documentsApi.create(section, { title }, file);
        await refresh();
      },
      [refresh]
    );

    const update = useCallback(
      async (document, { title }, file) => {
        await documentsApi.update(document.section, document._id, { title }, file);
        await refresh();
      },
      [refresh]
    );

    const remove = useCallback(
      async (document) => {
        await documentsApi.remove(document.section, document._id);
        await refresh();
      },
      [refresh]
    );

    return useMemo(
      () => ({ items, loading, error, refresh, ensureLoaded, create, update, remove }),
      [items, loading, error, refresh, ensureLoaded, create, update, remove]
    );
  }
);

const toDepartmentPayload = (form) => ({
  department: form.department.trim(),
  approvedIntake: Number(form.approvedIntake),
  avgPackage: String(form.avgPackage),
});

export const { Provider: PlacementsProvider, useResource: usePlacements } = createResourceContext(
  "Placements",
  () => {
    const { items, loading, error, refresh, ensureLoaded } = useCrudState(placementsApi.list);

    const rows = useMemo(
      () =>
        items
          .flatMap((placement) =>
            placement.departments.map((dept) => ({
              ...dept,
              year: placement.year,
              placementId: placement._id,
              isOnlyDepartment: placement.departments.length === 1,
            }))
          )
          .sort((a, b) => String(b.year).localeCompare(String(a.year))),
      [items]
    );

    const years = useMemo(() => [...new Set(rows.map((r) => r.year))], [rows]);

    const addRow = useCallback(
      async (form) => {
        await placementsApi.addDepartment(form.year.trim(), toDepartmentPayload(form));
        await refresh();
      },
      [refresh]
    );

    const updateRow = useCallback(
      async (row, form) => {
        await placementsApi.updateDepartment(row.placementId, row._id, toDepartmentPayload(form));
        await refresh();
      },
      [refresh]
    );

    const removeRow = useCallback(
      async (row) => {
        if (row.isOnlyDepartment) await placementsApi.remove(row.placementId);
        else await placementsApi.removeDepartment(row.placementId, row._id);
        await refresh();
      },
      [refresh]
    );

    return useMemo(
      () => ({
        rows,
        years,
        loading,
        error,
        refresh,
        ensureLoaded,
        addRow,
        updateRow,
        removeRow,
      }),
      [rows, years, loading, error, refresh, ensureLoaded, addRow, updateRow, removeRow]
    );
  }
);

export const { Provider: AchievementsProvider, useResource: useAchievements } = createCrudContext(
  "Achievements",
  achievementsApi
);
export const { Provider: AicteCoursesProvider, useResource: useAicteCourses } = createCrudContext(
  "AicteCourses",
  aicteCoursesApi
);
export const { Provider: CommitteeProvider, useResource: useCommittee } = createCrudContext(
  "Committee",
  committeeApi
);
export const { Provider: EventsProvider, useResource: useEvents } = createCrudContext(
  "Events",
  eventsApi
);
export const { Provider: FacultyProvider, useResource: useFaculty } = createCrudContext(
  "Faculty",
  facultyApi
);
export const { Provider: GalleryProvider, useResource: useGallery } = createCrudContext(
  "Gallery",
  galleryApi
);
export const { Provider: NoticesProvider, useResource: useNotices } = createCrudContext(
  "Notices",
  noticesApi
);
export const { Provider: SuccessStoriesProvider, useResource: useSuccessStories } =
  createCrudContext("SuccessStories", successStoriesApi);
