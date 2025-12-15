import { createBrowserRouter, Outlet } from "react-router-dom";
import { Header } from "../../widgets/header/ui/Header";
import { CatalogPage } from "../../pages/catalog/ui/CatalogPage";
import { ProductPage } from "../../pages/product/ui/ProductPage";
import { LoginPage } from "../../pages/auth/ui/LoginPage";
import { CartPage } from "../../pages/cart/ui/CartPage";
import { AppLayout } from "../layouts/AppLayout";

function RootLayout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  );
}

export const router = createBrowserRouter([
  {
  path: "/",
  element: <AppLayout />,
  children: [
    { index: true, element: <CatalogPage /> },
    { path: "products/:id", element: <ProductPage /> },
    { path: "cart", element: <CartPage /> },
    { path: "login", element: <LoginPage /> },
  ],
},
]);

