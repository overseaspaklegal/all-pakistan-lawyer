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
import PasswordReset from "./pages/PasswordReset";
import ContactUsPage from "./pages/ContactPage";
import ForLawyersPage from "./pages/ForLawyersPage";
import { useEffect } from "react";
import { useLocation, Route, Routes } from "react-router-dom";
import WhatsAppContact from "./pages/WhatsappContact";
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
export default function App() {
  return (
    <>
    <ScrollToTop />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/lawyers-directory" element={<LawyersDirectoryPage />} />
          <Route path="/lawyer-login" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/lawyer/onboarding" element={<LawyerOnboarding />} />
          <Route path="/lawyer/profile/:id" element={<LawyerProfilePage />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/password-reset" element={<PasswordReset />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="/for-lawyers" element={<ForLawyersPage />} />
          <Route path="/whatsapp-contact" element={<WhatsAppContact />} />
        </Route>
      </Routes>
      <WhatsAppButton />
    </>
  );
}