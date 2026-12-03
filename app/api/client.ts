import { siteConfig } from "@/siteConfig";
import { resolveStatic, resolveStaticMutation } from "@/lib/static-api";

const BASE_URL = siteConfig.apiBaseUrl;

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * 静态版：不再请求 FastAPI，读操作直接走构建期数据；
 * 写操作（点赞/评论/登录）没有后端可落库，统一返回占位结果或 401。
 */
async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const method = (options?.method || "GET").toUpperCase();
  try {
    if (method === "GET") {
      return resolveStatic<T>(path);
    }
    return resolveStaticMutation<T>(path, method);
  } catch (error) {
    if (error instanceof Error && "status" in error) {
      throw new ApiError(error.message, (error as ApiError).status);
    }
    throw new ApiError("Static API Error", 500);
  }
}

function qs(params?: Record<string, string | number | undefined>): string {
  if (!params) return "";
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== ""
  );
  if (!entries.length) return "";
  return "?" + new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString();
}

export { request, qs, ApiError, BASE_URL };
