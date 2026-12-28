import { lazy, Suspense } from "react";
import { Spinner } from "react-bootstrap";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { MainLayout } from "@/app/layouts/MainLayout";

const MainPage = lazy(() => import("@/pages/main").then((m) => ({ default: m.MainPage })));
const NotFoundPage = lazy(() => import("@/pages/not-found").then((m) => ({ default: m.NotFoundPage })));

const HotelsPage = lazy(() => import("@/pages/hotels").then((m) => ({ default: m.HotelsPage })));
const HotelEditPage = lazy(() =>import("@/pages/hotels-edit").then((m) => ({default: m.HotelEditPage,})) );
const HotelRoomsPage = lazy(() =>import("@/pages/hotel-rooms").then((m) => ({default: m.HotelRoomsPage, })));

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
            



        ],
    },
]);

export const AppRouter = () => {
    return <RouterProvider router={router} />;
};
