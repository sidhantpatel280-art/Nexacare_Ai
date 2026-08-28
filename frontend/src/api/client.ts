import axios from "axios";

// ============================================================
// API BASE URL
// ============================================================
// Frontend: http://localhost:5173
// Backend : http://localhost:1000
//
// You can override this with VITE_API_URL in .env
// Example:
// VITE_API_URL=http://localhost:1000/api
// ============================================================

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:1000/api";

// ============================================================
// AXIOS INSTANCE
// ============================================================

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================================
// REQUEST INTERCEPTOR
// Attach JWT access token to every request
// ============================================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ============================================================
// RESPONSE INTERCEPTOR
// Handle expired access tokens
// ============================================================

api.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    const originalRequest = error.config;

    // ----------------------------------------------------------
    // No original request available
    // ----------------------------------------------------------

    if (!originalRequest) {
      return Promise.reject(error);
    }

    // ----------------------------------------------------------
    // Only refresh on 401
    // ----------------------------------------------------------

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refreshToken");

      // --------------------------------------------------------
      // No refresh token
      // --------------------------------------------------------

      if (!refreshToken) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        window.location.href = "/login";

        return Promise.reject(error);
      }

      try {
        // ------------------------------------------------------
        // Refresh access token
        // ------------------------------------------------------

        const refreshResponse = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {
            refreshToken,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );

        const newAccessToken = refreshResponse.data?.accessToken;

        // ------------------------------------------------------
        // Validate refresh response
        // ------------------------------------------------------

        if (!newAccessToken) {
          throw new Error("Refresh API did not return an access token");
        }

        // ------------------------------------------------------
        // Save new token
        // ------------------------------------------------------

        localStorage.setItem("accessToken", newAccessToken);

        // ------------------------------------------------------
        // Retry original request
        // ------------------------------------------------------

        originalRequest.headers = originalRequest.headers || {};

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        console.error("TOKEN REFRESH FAILED:", refreshError);

        // ------------------------------------------------------
        // Clear invalid session
        // ------------------------------------------------------

        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        window.location.href = "/login";

        return Promise.reject(refreshError);
      }
    }

    // ----------------------------------------------------------
    // Other errors
    // ----------------------------------------------------------

    return Promise.reject(error);
  },
);

export default api;
