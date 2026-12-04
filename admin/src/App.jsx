import { lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes, Outlet } from "react-router-dom";
import { Layout } from "./components/Layout";
import LoginPage from "./features/auth/LoginPage";
const DashboardPage = lazy(() => import("./features/dashboard/DashboardPage"));
const FacultyPage = lazy(() => import("./features/faculty/FacultyPage"));
const EventsPage = lazy(() => import("./features/events/EventsPage"));
const AchievementsPage = lazy(() => import("./features/achievements/AchievementsPage"));
const SuccessStoriesPage = lazy(() => import("./features/success-stories/SuccessStoriesPage"));
const PlacementsPage = lazy(() => import("./features/placements/PlacementsPage"));
const CommitteePage = lazy(() => import("./features/committee/CommitteePage"));
const GalleryPage = lazy(() => import("./features/gallery/GalleryPage"));
const NoticesPage = lazy(() => import("./features/notices/NoticesPage"));
const DocumentsPage = lazy(() => import("./features/documents/DocumentsPage"));
const PrincipalPage = lazy(() => import("./features/principal/PrincipalPage"));
const AicteCoursesPage = lazy(() => import("./features/aicte-courses/AicteCoursesPage"));
const ContactPage = lazy(() => import("./features/contact/ContactPage"));
const DepartmentsPage = lazy(() => import("./features/departments/DepartmentsPage"));
import { NotificationProvider } from "./context/NotificationContext";
import {
  AchievementsProvider,
  AicteCoursesProvider,
  AuthProvider,
  CommitteeProvider,
  DocumentsProvider,
  EventsProvider,
  FacultyProvider,
  GalleryProvider,
  NoticesProvider,
  PlacementsProvider,
  SuccessStoriesProvider,
  useAuth,
} from "./context";

export const App = () => (
  <AppProviders>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="faculty" element={<FacultyPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="achievements" element={<AchievementsPage />} />
            <Route path="success-stories" element={<SuccessStoriesPage />} />
            <Route path="placements" element={<PlacementsPage />} />
            <Route path="managing-committee" element={<CommitteePage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="notices" element={<NoticesPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="principal" element={<PrincipalPage />} />
            <Route path="aicte-courses" element={<AicteCoursesPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="successStory" element={<Navigate to="/success-stories" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </AppProviders>
);

const PROVIDERS = [
  NotificationProvider,
  AuthProvider,
  FacultyProvider,
  EventsProvider,
  AchievementsProvider,
  SuccessStoriesProvider,
  PlacementsProvider,
  CommitteeProvider,
  AicteCoursesProvider,
  GalleryProvider,
  NoticesProvider,
  DocumentsProvider,
];

export const AppProviders = ({ children }) =>
  PROVIDERS.reduceRight((tree, Provider) => <Provider>{tree}</Provider>, children);

export const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};
