import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
const API = String(
  import.meta.env.VITE_APP_SERVER_URL ||
    (import.meta.env.DEV ? "http://localhost:5000" : ""),
).replace(/\/+$/, "");
const auth = () => ({
  headers: { Authorization: "Bearer " + (localStorage.getItem("token") || "") },
  withCredentials: true,
});
export const seoKeys = {
  public: (path) => ["seo", "public", path],
  admin: (path) => ["seo", "admin", path],
};
export function usePublicSeo(path, enabled = true) {
  return useQuery({
    queryKey: seoKeys.public(path),
    enabled,
    queryFn: async () => {
      try {
        return (await axios.get(API + "/api/seo", { params: { path } })).data
          .data;
      } catch (e) {
        if (e.response?.status === 404 && e.response.data?.data)
          return e.response.data.data;
        throw e;
      }
    },
    staleTime: 30000,
    retry: 1,
    refetchOnWindowFocus: "always",
  });
}
export function useAdminSeo(path) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: seoKeys.admin(path),
    queryFn: async () =>
      (await axios.get(API + "/api/admin/seo", { ...auth(), params: { path } }))
        .data.data,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const refresh = (result) => {
    qc.setQueryData(seoKeys.admin(result.path), result);
    qc.setQueryData(seoKeys.public(result.path), result.metadata);
    qc.invalidateQueries({ queryKey: ["seo", "public"] });
    qc.invalidateQueries({ queryKey: ["seo", "admin"] });
  };
  const save = useMutation({
    mutationFn: async (payload) =>
      (await axios.put(API + "/api/admin/seo", payload, auth())).data.data,
    onSuccess: refresh,
  });
  const reset = useMutation({
    mutationFn: async () =>
      (
        await axios.delete(API + "/api/admin/seo", {
          ...auth(),
          params: { path },
        })
      ).data.data,
    onSuccess: refresh,
  });
  return { ...query, save, reset, API };
}
