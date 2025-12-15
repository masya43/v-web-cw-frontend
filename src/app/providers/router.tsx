import { createBrowserRouter, Outlet } from "react-router-dom";
import { Header } from "../../widgets/header/ui/Header";
import { CatalogPage } from "../../pages/catalog/ui/CatalogPage";
import { ProductPage } from "../../pages/product/ui/ProductPage";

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
    element: <RootLayout />,
    children: [
      { index: true, element: <CatalogPage /> },
      { path: "products/:id", element: <ProductPage /> },
    ],
  },
]);
