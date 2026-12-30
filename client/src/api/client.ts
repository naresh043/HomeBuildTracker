import axios from "axios";
import { toast } from "sonner";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<{ code?: string; message?: string }>(error)) {
      const status = error.response?.status;
      const code = error.response?.data?.code;
      const requestUrl = error.config?.url ?? "";

      if (status === 403 && code === "GUEST_READ_ONLY") {
        toast.info(
          error.response?.data?.message ||
            "Guest mode is read-only. Sign in with an owner account to make changes.",
        );
      } else if (
        status === 401 &&
        !requestUrl.includes("/auth/me") &&
        !requestUrl.includes("/auth/login") &&
        !requestUrl.includes("/auth/guest")
      ) {
        window.dispatchEvent(new CustomEvent("hbt-auth-expired"));
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
