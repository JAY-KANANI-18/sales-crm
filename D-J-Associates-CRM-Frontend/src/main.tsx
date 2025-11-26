import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ToastContainer } from "react-toastify";

import "simplebar-react/dist/simplebar.min.css";
import "swiper/swiper-bundle.css";
import App, { RouterApp } from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import "./index.css";

const queryClient = new QueryClient();

const isRouter = import.meta.env.VITE_IS_ROUTER;
console.log(isRouter);
if (isRouter) {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <RouterApp />
    </StrictMode>,
  );
} else {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ToastContainer />
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AppWrapper>
            <App />
          </AppWrapper>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
