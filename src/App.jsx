import { Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import WhatsAppButton from "./components/common/WhatsappButton";
import PrivacyPolicy from "./pages/PrivacyPolicy";
export default function App() {
  return (
    <>
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        {/* Add future pages here, one route at a time. */}
        <Route path="*" element={<NotFound />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      </Route>
    </Routes>
      <WhatsAppButton />
    </>
  );
}