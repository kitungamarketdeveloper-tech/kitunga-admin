import { Provider } from "react-redux";
import { createRoot } from "react-dom/client";
import { store } from "./app/store";
import "@fontsource-variable/inter/index.css";
import "./app/styles/global.css";
import "./app/styles/typography.css";
import "./shared/ui/admin-primitives.css";
import { App } from "./app/App";
import { Auth } from "./features/auth";
const preview = import.meta.env.DEV
  ? Number(new URLSearchParams(location.search).get("a14"))
  : 0;
createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    {Number.isInteger(preview) && preview >= 1 && preview <= 11 ? (
      <Auth preview={preview} load={async () => {}} notice="" />
    ) : (
      <App />
    )}
  </Provider>,
);
