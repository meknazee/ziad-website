import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Services from "./pages/Services";
import Packages from "./pages/Packages";
import WorkingAthlete from "./pages/WorkingAthlete";
import Book from "./pages/Book";
import BookMeetingType from "./pages/BookMeetingType";
import BookSuccess from "./pages/BookSuccess";
import Auth from "./pages/Auth";
import GiftCards from "./pages/GiftCards";
import GiftCardOrder from "./pages/GiftCardOrder";
import GiftCardsAdmin from "./pages/GiftCardsAdmin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/services" element={<Services />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/playbook" element={<WorkingAthlete />} />
            <Route path="/working-athlete" element={<Navigate to="/playbook" replace />} />
            {/* Redirect the old route so existing links don't 404 */}
            <Route
              path="/strength-conditioning"
              element={<Navigate to="/playbook" replace />}
            />
            <Route path="/book" element={<Book />} />
            <Route path="/book/success" element={<BookSuccess />} />
            <Route path="/book/:slug" element={<BookMeetingType />} />
            <Route path="/gift-cards" element={<GiftCards />} />
            <Route path="/admin" element={<GiftCardsAdmin />} />
            <Route path="/gift-cards/admin" element={<GiftCardsAdmin />} />
            <Route path="/gift-cards/order/:token" element={<GiftCardOrder />} />
            <Route path="/auth" element={<Auth />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
