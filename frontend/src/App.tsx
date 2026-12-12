import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PublicOnly, RequireAuth } from "@/routes/guards";
import AppLayout from "@/layouts/AppLayout";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import AdminPage from "@/pages/AdminPage";
import Dashboard from "@/pages/Dashboard";
import Onboarding from "@/pages/Onboarding";
import VisualTest from "@/pages/VisualTest";
import ModulePage from "@/pages/ModulePage";
import SpeechPage from "@/pages/SpeechPage";
import AuralTest from "@/pages/AuralTest";
import ReadTest from "@/pages/ReadTest";
import LogicLesson from "@/pages/LogicLesson";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    element: <PublicOnly />,
    children: [
      { path: "/", element: <Onboarding /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
    ],
  },
  { path: "/admin", element: <AdminPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: "test/visual", element: <VisualTest /> },
      { path: "test/aural", element: <AuralTest /> },
      { path: "test/read", element: <ReadTest /> },
      {
        element: <AppLayout />,
        children: [
          { path: "dashboard", element: <Dashboard /> },
          { path: "lesson/logic-gates", element: <LogicLesson /> },
          { path: "chat", element: <ModulePage title="Conversation" /> },
          { path: "vision", element: <ModulePage title="Vision" /> },
          { path: "ocr", element: <ModulePage title="OCR" /> },
          { path: "speech", element: <SpeechPage /> },
          { path: "documents", element: <ModulePage title="Documents" /> },
          { path: "settings", element: <ModulePage title="Settings" /> },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}