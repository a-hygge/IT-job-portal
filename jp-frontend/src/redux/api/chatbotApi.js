import baseApi from "src/redux/api/chatbotBaseApi";

const chatbotApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createChatSession: build.mutation({
      query: () => ({
        url: "/sessions",
        method: "POST",
      }),
      invalidatesTags: ["ChatSession"],
    }),

    getUserApplications: build.query({
      query: () => ({
        url: "/applications",
        method: "GET",
      }),
    }),

    startInterviewPreparation: build.mutation({
      query: (sessionId) => ({
        url: `/sessions/${sessionId}/start`,
        method: "POST",
      }),
      invalidatesTags: ["ChatSession"],
    }),

    sendChatMessage: build.mutation({
      query: ({ sessionId, message }) => ({
        url: `/sessions/${sessionId}/messages`,
        method: "POST",
        body: { message },
      }),
      invalidatesTags: ["ChatMessage", "ChatSession"],
    }),

    getChatSession: build.query({
      query: (sessionId) => ({
        url: `/sessions/${sessionId}`,
        method: "GET",
      }),
      providesTags: ["ChatSession", "ChatMessage"],
    }),

    uploadChatbotCV: build.mutation({
      query: ({ sessionId, formData }) => ({
        url: `/sessions/${sessionId}/cv`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["ChatMessage", "ChatSession"],
    }),

    getCVSuggestions: build.query({
      query: (sessionId) => ({
        url: `/sessions/${sessionId}/cv/suggestions`,
        method: "GET",
      }),
      providesTags: ["ChatSession"],
    }),
  }),
});

export const {
  useCreateChatSessionMutation,
  useGetUserApplicationsQuery,
  useStartInterviewPreparationMutation,
  useSendChatMessageMutation,
  useGetChatSessionQuery,
  useUploadChatbotCVMutation,
  useGetCVSuggestionsQuery,
} = chatbotApi;

export default chatbotApi;
