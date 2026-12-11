import { Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import WhatsAppButton from "./components/common/WhatsappButton";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import LawyersDirectoryPage from "./pages/LawyersDirectory";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import LawyerOnboarding from "./pages/LawyerOnboarding";
import LawyerProfilePage from "./pages/LawyerProfile";
export default function App() {
  return (
    <>
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/lawyers-directory" element={<LawyersDirectoryPage />} />
        <Route path="/lawyer-login" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/lawyer/onboarding" element={<LawyerOnboarding />} />
        {/* <Route path="/lawyer/profile" element={<LawyerProfilePage />} /> */}
        <Route path="/lawyer/profile/:id" element={<LawyerProfilePage />} />
        {/* Add future pages here, one route at a time. */}
        <Route path="*" element={<NotFound />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      </Route>
    </Routes>
      <WhatsAppButton />
    </>
  );
}