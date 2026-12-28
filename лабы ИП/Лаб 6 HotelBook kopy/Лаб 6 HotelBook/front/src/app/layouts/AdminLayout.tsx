import { NavLink, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/modules/session";
import { ToastMenu } from "@/widgets/toast";
import { useLogout } from "@/widgets/userinfo";

import "./admin.css";

const MENU = [
  { to: "/bookings", label: "Бронирования" },
  { to: "/hotels", label: "Отели" },
  { to: "/rooms", label: "Номера" },
  { to: "/users", label: "Гости" },
];

const TITLES: Record<string, string> = {
  bookings: "Бронирования",
  hotels: "Отели",
  rooms: "Номера",
  users: "Гости",
};

// Каркас разделов администратора: боковое меню + верхняя панель с заголовком
export const AdminLayout = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const logout = useLogout();

  const title = TITLES[pathname.split("/")[1]] ?? "Администрирование";
  const login = user?.login ?? "";

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink to="/" className="admin-brand">
          <span className="hb-logo">H</span>
          HotelBook
        </NavLink>
        <div className="admin-role">Администратор</div>

        <nav className="admin-menu">
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to} className="admin-menu-item">
              <span className="admin-dot" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <NavLink to="/" className="admin-menu-item">
            <span className="admin-dot" />
            На сайт
          </NavLink>
          <button type="button" className="admin-logout" onClick={logout}>
            Выйти
          </button>
        </div>
      </aside>

      <div className="admin-content">
        <div className="admin-topbar">
          <h1>{title}</h1>
          <div className="admin-topbar-right">
            <ToastMenu />
            <div className="admin-user">
              <span className="admin-avatar">
                {login.charAt(0).toUpperCase()}
              </span>
              {login}
            </div>
          </div>
        </div>

        <div className="admin-body">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
