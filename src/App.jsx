import React from "react"
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import AdminLayout from "./pages/AdminLayout"
import Admin from "./pages/Admin"
import AddProduct from "./pages/AddProduct"
import Users from "./pages/Users"
import ProtectedRoute from "./components/ProtectedRoute"
import Login from "./pages/Login"
import Category from "./pages/Category"
import Product from "./pages/Product"
import DeletedProducts from "./pages/DeletedProducts"
import Test from "./pages/Test"
function App() {
  const AppRouter = createBrowserRouter([
    {
      path: "/login",
      element: <Login />,
    },
    {
      path: "/test",
      element: <Test />,
    },
    {
      path: "/",
      element: (
        <ProtectedRoute>
          <AdminLayout />
        </ProtectedRoute>

      ),
      children: [
        {
          path: "/",
          element: <Admin />,
        },
        {
          path: "/addProducts",
          element: <AddProduct />,
        },
        {
          path: "/users",
          element: <Users />,
        },
        {
          path: "/category",
          element: <Category />,
        },
        {
          path: "/product",
          element: <Product />,
        },
        {
          path: "/deletedProducts",
          element: <DeletedProducts />,
        },
      ],
    },
  ])
  return <RouterProvider router={AppRouter} />
}

export default App

