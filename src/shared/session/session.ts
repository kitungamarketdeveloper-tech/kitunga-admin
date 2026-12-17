import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
const initialState = { signedOut: false, expired: false, notice: "" };
export const session = createSlice({
  name: "session",
  initialState,
  reducers: {
    endSession: (_, action: PayloadAction<string>) => ({
      signedOut: true,
      expired: false,
      notice: action.payload,
    }),
    expireSession: () => ({ signedOut: true, expired: true, notice: "" }),
    checkSession: () => initialState,
  },
});
export const { endSession, expireSession, checkSession } = session.actions;
