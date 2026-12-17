import { riderPay } from "../shared/rider-pay/policy";
import { drafts } from "../shared/disputes/drafts";
import { decisions } from "../shared/accounts/decisions";
import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { session, endSession, expireSession } from "../shared/session/session";
import { baseApi } from "../shared/api/baseApi";
const listener = createListenerMiddleware();
listener.startListening({
  matcher: isAnyOf(endSession, expireSession),
  effect: (_, api) => {
    api.dispatch(baseApi.util.resetApiState());
  },
});
export const store = configureStore({
  reducer: {
    session: session.reducer,
    decisions: decisions.reducer,
    disputeDrafts: drafts.reducer,
    riderPay: riderPay.reducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefault) =>
    getDefault().prepend(listener.middleware).concat(baseApi.middleware),
  // Authentication mutations contain short-lived secrets in their arguments.
  devTools: false,
});
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector =
  useSelector.withTypes<ReturnType<typeof store.getState>>();
