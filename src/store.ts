import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { session, endSession } from "./session";
import { adminApi } from "./api";
const listener = createListenerMiddleware();
listener.startListening({
  actionCreator: endSession,
  effect: (_, api) => {
    api.dispatch(adminApi.util.resetApiState());
  },
});
export const store = configureStore({
  reducer: {
    session: session.reducer,
    [adminApi.reducerPath]: adminApi.reducer,
  },
  middleware: (getDefault) =>
    getDefault().prepend(listener.middleware).concat(adminApi.middleware),
  // Authentication mutations contain short-lived secrets in their arguments.
  devTools: false,
});
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector =
  useSelector.withTypes<ReturnType<typeof store.getState>>();
