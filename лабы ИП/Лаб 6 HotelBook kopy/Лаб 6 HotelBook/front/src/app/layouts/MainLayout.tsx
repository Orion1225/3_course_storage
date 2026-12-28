import { Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/modules/session";
import { Footer } from "@/widgets/footer";
import { Header } from "@/widgets/header";

import { AdminLayout } from "./AdminLayout";

// Страницы, которые выглядят одинаково для всех: поиск отелей, выбор номера и оплата
const PUBLIC_PAGES =
  /^\/(hotels\/[^/]+\/rooms|bookings\/[^/]+\/(pay|payment\/[^/]+))?\/?$/;

export const MainLayout = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const isAdmin = (user?.roles ?? []).some(
    (role) => role.toLowerCase() === "admin",
  );

  // Разделы управления у администратора: тёмная боковая панель (макет администратора)
  if (isAdmin && !PUBLIC_PAGES.test(pathname)) {
    return <AdminLayout />;
  }

  // Главная страница занимает всю ширину (голубой блок поиска), остальные - в контейнере
  const isMain = pathname === "/";

  return (
    <>
      <Header />
      <main className="main flex-grow-1">
        {isMain ? (
          <Outlet />
        ) : (
          <div className="hb-container hb-page">
            <Outlet />
          </div>
        )}
      </main>
      <Footer />
    </>
  );
};
