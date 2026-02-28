import baseApi from "src/redux/api/baseApi";

const adminAuthApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    adminLogin: build.mutation({
      query: (body) => ({
        url: "/admin/auth/login",
        method: "POST",
        body,
      }),
    }),
    adminRefreshToken: build.mutation({
      query: (body) => ({
        url: "/admin/auth/refresh-token",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useAdminLoginMutation, useAdminRefreshTokenMutation } = adminAuthApi;
export default adminAuthApi;
