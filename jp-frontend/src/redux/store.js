import { configureStore } from "@reduxjs/toolkit";
import adminApi from "src/redux/api/adminApi";
import adminAuthApi from "src/redux/api/adminAuthApi";
import authApi from "src/redux/api/authApi";
import companyApi from "src/redux/api/companyApi";
import suggestApi from "src/redux/api/suggestApi.js";
import chatbotApi from "src/redux/api/chatbotApi.js";

import authReducer from "src/redux/state/reducers/authReducer";

const store = configureStore({
  reducer: {
    // state reducers
    auth: authReducer,

    // api reducers
    [authApi.reducerPath]: authApi.reducer,
    [adminAuthApi.reducerPath]: adminAuthApi.reducer,
    [adminApi.reducerPath]: adminApi.reducer,
    [companyApi.reducerPath]: companyApi.reducer,
    [suggestApi.reducerPath]: suggestApi.reducer,
    [chatbotApi.reducerPath]: chatbotApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      adminAuthApi.middleware,
      adminApi.middleware,
      companyApi.middleware,
      suggestApi.middleware,
      chatbotApi.middleware,
    ),
});

export default store;
