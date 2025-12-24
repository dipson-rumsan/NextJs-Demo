import axios from "axios";
import { HR_BASE_URL } from "@/constants";

const hrAxiosInstance = axios.create({
  baseURL: HR_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default hrAxiosInstance;
