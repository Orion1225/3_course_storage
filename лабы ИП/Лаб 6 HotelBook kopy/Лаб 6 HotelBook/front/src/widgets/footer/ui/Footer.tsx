import { Link } from "react-router-dom";

import "./style.css";

// Подвал сайта (по макету «Group подвал»)
export const Footer = () => {
  return (
    <footer className="hb-footer">
      <div className="hb-container">
        <div className="hb-footer-grid">
          <div className="hb-footer-brand">
            <div className="hb-footer-title">HotelBook</div>
            <p>
              Находите отели. Планируйте поездки.
              <br />
              Бронируйте отдых с комфортом.
            </p>
          </div>

          <div>
            <div className="hb-footer-head">Контакты</div>
            <p>+7 (800) 000-00-00</p>
            <p>support@hotelbook.ru</p>
            <p>Ежедневно, 09:00–21:00</p>
          </div>

          <div>
            <div className="hb-footer-head">Навигация</div>
            <p>
              <Link to="/">Отели</Link>
            </p>
            <p>
              <Link to="/bookings">Мои бронирования</Link>
            </p>
          </div>
        </div>

        <div className="hb-footer-bottom">
          <span>
            © {new Date().getFullYear()} HotelBook. Все права защищены.
          </span>
          <span>Сервис бронирования отелей</span>
        </div>
      </div>
    </footer>
  );
};
