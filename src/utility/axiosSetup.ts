// src/api/axiosSetup.ts

import axios from "axios";

let isRedirecting = false;
let isInitialized = false;

export function setupAxiosInterceptors(onLogout: () => void) {
  // Prevent duplicate interceptors (VERY IMPORTANT in React)
  if (isInitialized) return;
  isInitialized = true;

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      console.log("error", error);
      if (error.response?.status === 401) {
        console.log("[auth] 401 detected");

        const requestUrl: string = error.config?.url ?? "";
        if (requestUrl.includes("data/log")) {
          return Promise.reject(error);
        }

        if (!isRedirecting) {
          isRedirecting = true;

          // Clear auth
          const isAdminPanelUser = localStorage.getItem("papyrusai_is_admin_panel_user") === "true";
          localStorage.removeItem("papyrusai_access_token");
          localStorage.removeItem("papyrusai_user");
          localStorage.removeItem("sessionId");
          localStorage.removeItem("papyrusai_is_admin_panel_user");

          // Update React state
          onLogout();

          // Admin panel users redirect to their external login; everyone else
          // goes to the in-app login page (which shows the Amplify Authenticator).
          if (isAdminPanelUser) {
            window.location.replace(process.env.REACT_APP_ADMIN_PANEL_LOGIN_URL || "");
          } else {
            window.location.replace("/login");
          }
        }
      }

      return Promise.reject(error);
    }
  );
}
