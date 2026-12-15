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
    if (
      axios.isAxiosError<{ code?: string; message?: string }>(error) &&
      error.response?.status === 403 &&
      error.response.data?.code === "GUEST_READ_ONLY"
    ) {
      toast.info(
        error.response.data.message ||
          "Guest mode is read-only. Sign in with an owner account to make changes.",
      );
    }
    return Promise.reject(error);
  },
);

export default apiClient;
