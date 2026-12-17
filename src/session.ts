import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Session cookies and credentials never belong in Redux state.
export const session = createSlice({
  name: "session",
  initialState: { signedOut: false, notice: "" },
  reducers: {
    endSession: (_, action: PayloadAction<string>) => ({
      signedOut: true,
      notice: action.payload,
    }),
    checkSession: () => ({ signedOut: false, notice: "" }),
  },
});
export const { checkSession, endSession } = session.actions;
