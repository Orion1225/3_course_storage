import { useEffect, useState } from "react";
import { Alert, Button, Spinner } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";

import { OrderSummary, Stepper } from "./OrderSummary";
import { formatPrice, usePaymentOrder } from "./usePaymentOrder";
import "./style.css";

// Бронь удерживается 15 минут (в макете - только отсчёт на странице, на сервере ничего не отменяется)
const HOLD_SECONDS = 15 * 60;

const METHODS = ["Банковская карта", "СБП", "ЮMoney"];

const formatTimer = (seconds: number): string => {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
};

// Шаг 2 бронирования: сводка и переход на страницу оплаты ЮKassa (заглушка)
export const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const order = usePaymentOrder(bookingId);

  const [secondsLeft, setSecondsLeft] = useState(HOLD_SECONDS);
  const [agree, setAgree] = useState(true);

  useEffect(() => {
    const timer = setInterval(
      () => setSecondsLeft((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  const expired = secondsLeft === 0;

  const handlePay = () => navigate(`/yookassa/${bookingId}`);

  if (order.isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div className="pay-page">
      <h1>Бронирование номера</h1>
      <Stepper step={2} />

      {order.error && <Alert variant="danger">{order.error}</Alert>}

      <div className="pay-layout">
        <section className="pay-card">
          <h2>Оплата</h2>

          <div className="pay-notice pay-notice-info">
            <strong>Оплата проходит на защищённой странице ЮKassa.</strong>
            <span>
              HotelBook не получает и не хранит данные вашей банковской карты.
            </span>
          </div>

          <div className="pay-methods-title">
            Способы оплаты на странице ЮKassa
          </div>
          <div className="pay-methods">
            {METHODS.map((method) => (
              <span key={method} className="pay-method">
                {method}
              </span>
            ))}
          </div>

          <div className="pay-notice pay-notice-warning">
            <strong>
              {expired
                ? "Время удержания брони истекло"
                : `Бронь удерживается за вами: ${formatTimer(secondsLeft)}`}
            </strong>
            <span>
              {expired
                ? "Вернитесь к данным гостя и оформите бронирование заново."
                : "Если оплата не поступит за это время, бронь будет отменена автоматически."}
            </span>
          </div>

          <label className="pay-agree">
            <input
              type="checkbox"
              checked={agree}
              onChange={(event) => setAgree(event.target.checked)}
            />
            Я ознакомился с условиями отмены: бесплатная отмена не позднее чем
            за 24 часа до заезда
          </label>

          <Link className="pay-back" to={`/bookings/edit/${bookingId}`}>
            ‹ Назад к данным гостя
          </Link>
        </section>

        <OrderSummary order={order}>
          <Button
            variant="primary"
            className="w-100 mt-3"
            disabled={!agree || expired}
            onClick={handlePay}
          >
            Оплатить {formatPrice(order.total)}
          </Button>
        </OrderSummary>
      </div>
    </div>
  );
};
