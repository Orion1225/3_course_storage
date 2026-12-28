import { lazy, Suspense } from "react";
import { Spinner } from "react-bootstrap";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { MainLayout } from "@/app/layouts/MainLayout";

import { AuthLayout } from "../layouts/AuthLayout";
import { RoleBasedLayout } from "../layouts/RoleBasedLayout";

const LoginPage = lazy(() =>
  import("@/pages/auth").then((m) => ({ default: m.LoginPage })),
);
const SignupPage = lazy(() =>
  import("@/pages/auth").then((m) => ({ default: m.SignupPage })),
);

const MainPage = lazy(() =>
  import("@/pages/main").then((m) => ({ default: m.MainPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/not-found").then((m) => ({ default: m.NotFoundPage })),
);

const HotelsPage = lazy(() =>
  import("@/pages/hotels").then((m) => ({ default: m.HotelsPage })),
);
const HotelEditPage = lazy(() =>
  import("@/pages/hotels-edit").then((m) => ({ default: m.HotelEditPage })),
);
const HotelRoomsPage = lazy(() =>
  import("@/pages/hotel-rooms").then((m) => ({ default: m.HotelRoomsPage })),
);

const RoomsPage = lazy(() =>
  import("@/pages/rooms").then((m) => ({ default: m.RoomsPage })),
);
const RoomEditPage = lazy(() =>
  import("@/pages/rooms-edit").then((m) => ({ default: m.RoomEditPage })),
);
const UsersPage = lazy(() =>
  import("@/pages/users").then((m) => ({ default: m.UsersPage })),
);
const UserEditPage = lazy(() =>
  import("@/pages/users-edit").then((m) => ({ default: m.UserEditPage })),
);
const BookingsPage = lazy(() =>
  import("@/pages/bookings").then((m) => ({ default: m.BookingsPage })),
);
const PaymentPage = lazy(() =>
  import("@/pages/payment").then((m) => ({ default: m.PaymentPage })),
);
const PaymentResultPage = lazy(() =>
  import("@/pages/payment").then((m) => ({ default: m.PaymentResultPage })),
);
const YooKassaMockPage = lazy(() =>
  import("@/pages/payment").then((m) => ({ default: m.YooKassaMockPage })),
);
const BookingEditPage = lazy(() =>
  import("@/pages/bookings-edit").then((m) => ({ default: m.BookingEditPage })),
);

export const PageLoader = (
  <div
    className="d-flex justify-content-center align-items-center"
    style={{ minHeight: "50vh" }}
  >
    <Spinner animation="border" variant="primary" />
  </div>
);

const page = (element: React.ReactNode) => (
  <Suspense fallback={PageLoader}>{element}</Suspense>
);

const router = createBrowserRouter([
  // Страницы входа и регистрации доступны без авторизации
  { path: "login", element: page(<LoginPage />) },
  { path: "signup", element: page(<SignupPage />) },
  {
    // Всё остальное только для вошедших пользователей, иначе переход на /login
    element: <AuthLayout />,
    children: [
      // Страница ЮKassa (макет) открывается без шапки и подвала HotelBook, как сторонний сервис
      { path: "yookassa/:bookingId", element: page(<YooKassaMockPage />) },
      {
        element: <MainLayout />,
        children: [
          // Доступно обеим ролям: просмотр отелей и номеров, список бронирований, создание брони
          { index: true, element: page(<MainPage />) },
          { path: "hotels/:hotelId/rooms", element: page(<HotelRoomsPage />) },
          { path: "bookings", element: page(<BookingsPage />) },
          { path: "bookings/edit", element: page(<BookingEditPage />) },
          // Оплата (заглушки): шаг оплаты и страницы результата
          { path: "bookings/:bookingId/pay", element: page(<PaymentPage />) },
          {
            path: "bookings/:bookingId/payment/:result",
            element: page(<PaymentResultPage />),
          },
          {
            // Только для администратора: управление отелями, номерами, гостями
            // и редактирование бронирований
            element: <RoleBasedLayout requiredRoles={["admin"]} />,
            children: [
              { path: "hotels", element: page(<HotelsPage />) },
              {
                path: "hotels/edit/:hotelId?",
                element: page(<HotelEditPage />),
              },
              { path: "rooms", element: page(<RoomsPage />) },
              { path: "rooms/edit/:roomId?", element: page(<RoomEditPage />) },
              { path: "users", element: page(<UsersPage />) },
              { path: "users/edit/:userId?", element: page(<UserEditPage />) },
              {
                path: "bookings/edit/:bookingId",
                element: page(<BookingEditPage />),
              },
            ],
          },
          { path: "*", element: page(<NotFoundPage />) },
        ],
      },
    ],
  },
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};
