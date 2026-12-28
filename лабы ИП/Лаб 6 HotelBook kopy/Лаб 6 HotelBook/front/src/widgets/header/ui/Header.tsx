import { NavLink } from "react-router-dom";

import { useAuth } from "@/modules/session";
import { ToastMenu } from "@/widgets/toast";
import { UserInfo } from "@/widgets/userinfo";
import "./style.css";

// Шапка пользовательской части сайта (по макету «00_шапка меню»)
export const Header = () => {
  const { user } = useAuth();
  const isAdmin = (user?.roles ?? []).some(
    (role) => role.toLowerCase() === "admin",
  );

  return (
    <header className="hb-header">
      <div className="hb-container hb-header-inner">
        <NavLink to="/" className="hb-brand">
          <span className="hb-logo">H</span>
          HotelBook
        </NavLink>

        <nav className="hb-nav">
          <NavLink to="/" end className="hb-nav-link">
            Отели
          </NavLink>
          <NavLink to="/bookings" className="hb-nav-link">
            Мои бронирования
          </NavLink>
          {isAdmin && (
            <NavLink to="/hotels" className="hb-nav-link">
              Администрирование
            </NavLink>
          )}
        </nav>

        <div className="hb-header-right">
          <ToastMenu />
          <UserInfo />
        </div>
      </div>
    </header>
  );
};
