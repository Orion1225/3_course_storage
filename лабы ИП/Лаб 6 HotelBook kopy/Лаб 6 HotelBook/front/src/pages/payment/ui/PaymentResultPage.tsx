import { Link, Navigate, useParams } from "react-router-dom";

import "./style.css";

type Result = "success" | "failed" | "processing";

interface ResultView {
  icon: string;
  title: string;
  text: (id: string) => string;
  primary: { label: string; to: (id: string) => string };
  secondary: { label: string; to: (id: string) => string };
}

const MY_BOOKINGS = { label: "Мои бронирования", to: () => "/bookings" };
const HOME = { label: "На главную", to: () => "/" };

const VIEWS: Record<Result, ResultView> = {
  success: {
    icon: "✓",
    title: "Оплата прошла успешно",
    text: (id) =>
      `Бронь № ${id} подтверждена. Детали бронирования доступны в разделе «Мои бронирования».`,
    primary: MY_BOOKINGS,
    secondary: HOME,
  },
  failed: {
    icon: "✕",
    title: "Оплата не прошла",
    text: () =>
      "Платёж отклонён. Деньги не списаны. Бронь удерживается ещё некоторое время, попробуйте оплатить повторно.",
    primary: { label: "Повторить оплату", to: (id) => `/bookings/${id}/pay` },
    secondary: MY_BOOKINGS,
  },
  processing: {
    icon: "◷",
    title: "Платёж обрабатывается",
    text: () =>
      "Банк ещё не подтвердил оплату. Статус брони обновится автоматически, обычно это занимает до нескольких минут.",
    primary: MY_BOOKINGS,
    secondary: HOME,
  },
};

// Страницы результата оплаты (заглушки): успешно / не прошла / обрабатывается
export const PaymentResultPage = () => {
  const { bookingId = "", result } = useParams();

  if (result !== "success" && result !== "failed" && result !== "processing") {
    return <Navigate to="/bookings" replace />;
  }

  const view = VIEWS[result];

  return (
    <div className="pay-result">
      <div className={`pay-result-card pay-result-${result}`}>
        <div className="pay-result-icon">{view.icon}</div>
        <h1>{view.title}</h1>
        <p>{view.text(bookingId)}</p>

        <Link className="btn btn-primary w-100" to={view.primary.to(bookingId)}>
          {view.primary.label}
        </Link>
        <Link
          className="btn btn-outline-primary w-100"
          to={view.secondary.to(bookingId)}
        >
          {view.secondary.label}
        </Link>
      </div>
    </div>
  );
};
