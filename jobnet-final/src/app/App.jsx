import { RouterProvider } from "react-router";
import AuthProvider from "../context/AuthProvider";
import FavoritesProvider from "../context/FavoritesProvider";
import ToastProvider from "../context/ToastProvider";
import { router } from "./router";
//new
function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <FavoritesProvider>
          <RouterProvider router={router} />
        </FavoritesProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
