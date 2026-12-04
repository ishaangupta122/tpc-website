import { BrowserRouter, Navigate, Route, Routes, Outlet } from "react-router-dom";
import { Layout } from "./components/Layout";
import LoginPage from "./features/auth/LoginPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import FacultyPage from "./features/faculty/FacultyPage";
import EventsPage from "./features/events/EventsPage";
import AchievementsPage from "./features/achievements/AchievementsPage";
import SuccessStoriesPage from "./features/success-stories/SuccessStoriesPage";
import PlacementsPage from "./features/placements/PlacementsPage";
import CommitteePage from "./features/committee/CommitteePage";
import GalleryPage from "./features/gallery/GalleryPage";
import NoticesPage from "./features/notices/NoticesPage";
import DocumentsPage from "./features/documents/DocumentsPage";
import PrincipalPage from "./features/principal/PrincipalPage";
import AicteCoursesPage from "./features/aicte-courses/AicteCoursesPage";
import ContactPage from "./features/contact/ContactPage";
import DepartmentsPage from "./features/departments/DepartmentsPage";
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
