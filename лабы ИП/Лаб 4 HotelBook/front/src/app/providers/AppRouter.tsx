import { lazy, Suspense } from "react";
import { Spinner } from "react-bootstrap";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { MainLayout } from "@/app/layouts/MainLayout";

const MainPage = lazy(() => import("@/pages/main").then((m) => ({ default: m.MainPage })));
const NotFoundPage = lazy(() => import("@/pages/not-found").then((m) => ({ default: m.NotFoundPage })));

const HotelsPage = lazy(() => import("@/pages/hotels").then((m) => ({ default: m.HotelsPage })));
const HotelEditPage = lazy(() =>import("@/pages/hotels-edit").then((m) => ({default: m.HotelEditPage,})) );
const HotelRoomsPage = lazy(() =>import("@/pages/hotel-rooms").then((m) => ({default: m.HotelRoomsPage, })));

const RoomsPage = lazy(() => import("@/pages/rooms").then((m) => ({ default: m.RoomsPage })));
const RoomEditPage = lazy(() => import("@/pages/rooms-edit").then((m) => ({ default: m.RoomEditPage })));
const UsersPage = lazy(() => import("@/pages/users").then((m) => ({ default: m.UsersPage })));
const UserEditPage = lazy(() => import("@/pages/users-edit").then((m) => ({ default: m.UserEditPage })));
const BookingsPage = lazy(() => import("@/pages/bookings").then((m) => ({ default: m.BookingsPage })));
const BookingEditPage = lazy(() => import("@/pages/bookings-edit").then((m) => ({ default: m.BookingEditPage })));

const PageLoader = (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
        <Spinner animation="border" variant="primary" />
    </div>
);

const router = createBrowserRouter([
    {
        path: "/",
        element: <MainLayout />,
        children: [
            {
                index: true,
                element: (
                    <Suspense fallback={PageLoader}>
                        <MainPage />
                    </Suspense>
                ),
            },
            
            {
                path: "*",
                element: (
                    <Suspense fallback={PageLoader}>
                        <NotFoundPage />
                    </Suspense>
                ),
            },
            {
                path: "hotels",
                element: (
                    <Suspense fallback={PageLoader}>
                        <HotelsPage />
                    </Suspense>
                ),
            },
            {
                path: "hotels/edit/:hotelId?",
                element: (
                    <Suspense fallback={PageLoader}>
                        <HotelEditPage />
                    </Suspense>
                ),
            },
            {
                path: "hotels/:hotelId/rooms",
                element: (
                    <Suspense fallback={PageLoader}>
                        <HotelRoomsPage />
                    </Suspense>
                ),
            },
            {
                path: "rooms",
                element: (
                    <Suspense fallback={PageLoader}>
                        <RoomsPage />
                    </Suspense>
                ),
            },
            {
                path: "rooms/edit/:roomId?",
                element: (
                    <Suspense fallback={PageLoader}>
                        <RoomEditPage />
                    </Suspense>
                ),
            },
            {
                path: "users",
                element: (
                    <Suspense fallback={PageLoader}>
                        <UsersPage />
                    </Suspense>
                ),
            },
            {
                path: "users/edit/:userId?",
                element: (
                    <Suspense fallback={PageLoader}>
                        <UserEditPage />
                    </Suspense>
                ),
            },
            {
                path: "bookings",
                element: (
                    <Suspense fallback={PageLoader}>
                        <BookingsPage />
                    </Suspense>
                ),
            },
            {
                path: "bookings/edit/:bookingId?",
                element: (
                    <Suspense fallback={PageLoader}>
                        <BookingEditPage />
                    </Suspense>
                ),
            },
            



        ],
    },
]);

export const AppRouter = () => {
    return <RouterProvider router={router} />;
};
