import { Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import WhatsAppButton from "./components/common/WhatsappButton";
export default function App() {
  return (
    <>
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        {/* Add future pages here, one route at a time. */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
      <WhatsAppButton />
    </>
  );
}