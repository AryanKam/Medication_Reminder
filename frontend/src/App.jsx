import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./components/ProtectedRoute";
import ElderlyDashboard from "./pages/elderly/ElderlyDashboard";
import MedicationsPage from "./pages/elderly/MedicationsPage";
import AddMedicationPage from "./pages/elderly/AddMedicationPage";
import SchedulePage from "./pages/elderly/SchedulePage";
import HistoryPage from "./pages/elderly/HistoryPage";
import CaregiverDashboard from "./pages/caregiver/CaregiverDashboard";
import ElderlyPatientDetail from "./pages/caregiver/ElderlyPatientDetail";
import NotFoundPage from "./pages/NotFoundPage";
import ProfilePage from "./pages/ProfilePage";
import useAuthStore from "./store/authStore";

function App() {
  const loadFromStorage = useAuthStore((state) => state.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="elderly">
              <ElderlyDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/medications"
          element={
            <ProtectedRoute role="elderly">
              <MedicationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/medications/add"
          element={
            <ProtectedRoute role="elderly">
              <AddMedicationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/medications/edit/:id"
          element={
            <ProtectedRoute role="elderly">
              <AddMedicationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/schedule"
          element={
            <ProtectedRoute role="elderly">
              <SchedulePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute role="elderly">
              <HistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/caregiver/dashboard"
          element={
            <ProtectedRoute role="caregiver">
              <CaregiverDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/caregiver/patients"
          element={
            <ProtectedRoute role="caregiver">
              <CaregiverDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/caregiver/patient/:elderlyUserId"
          element={
            <ProtectedRoute role="caregiver">
              <ElderlyPatientDetail />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        className="toast-body"
      />
    </>
  );
}

export default App;
