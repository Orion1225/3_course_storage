import { useState } from "react";
import { Button } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";

import { formatPrice, usePaymentOrder } from "./usePaymentOrder";
import "./style.css";

type Method = "card" | "sbp" | "yoomoney";
type Scenario = "success" | "failed" | "processing";

const METHOD_TABS: { id: Method; label: string }[] = [
  { id: "card", label: "Банковская карта" },
  { id: "sbp", label: "СБП" },
  { id: "yoomoney", label: "ЮMoney" },
];

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: "success", label: "Оплата прошла" },
  { id: "failed", label: "Платёж отклонён" },
  { id: "processing", label: "Платёж обрабатывается" },
];

// Заглушка страницы оплаты ЮKassa. Реального платежа нет: введённые данные никуда не передаются,
// кнопка «Оплатить» просто открывает страницу результата выбранного сценария.
export const YooKassaMockPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const order = usePaymentOrder(bookingId);

  const [method, setMethod] = useState<Method>("card");
  const [scenario, setScenario] = useState<Scenario>("success");

  const handlePay = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate(`/bookings/${bookingId}/payment/${scenario}`);
  };

  return (
    <div className="yk-page">
      <div className="yk-banner">
        Страница стороннего сервиса ЮKassa (макет). Данные карты вводятся здесь,
        а не на сайте HotelBook.
      </div>

      <form className="yk-card" onSubmit={handlePay} autoComplete="off">
        <h1>Оплата заказа</h1>
        <div className="yk-shop">Магазин: HotelBook</div>

        <div className="yk-order">
          <div>
            Бронь № {order.id} · {order.hotelName}
          </div>
          <div className="yk-order-sum">
            <span>К оплате</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
        </div>

        <div className="yk-tabs" role="tablist">
          {METHOD_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={method === tab.id}
              className={method === tab.id ? "active" : ""}
              onClick={() => setMethod(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {method === "card" && (
          <div className="yk-fields">
            <label className="yk-field">
              <span>Номер карты</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0000 0000 0000 0000"
                autoComplete="off"
              />
            </label>
            <div className="yk-row">
              <label className="yk-field">
                <span>Срок действия</span>
                <input type="text" placeholder="ММ/ГГ" autoComplete="off" />
              </label>
              <label className="yk-field">
                <span>CVC/CVV</span>
                <input type="password" placeholder="000" autoComplete="off" />
              </label>
            </div>
          </div>
        )}

        {method === "sbp" && (
          <div className="yk-placeholder">
            QR-код для оплаты через СБП (макет)
          </div>
        )}

        {method === "yoomoney" && (
          <div className="yk-placeholder">Вход в кошелёк ЮMoney (макет)</div>
        )}

        <label className="yk-field">
          <span>E-mail для чека</span>
          <input
            type="email"
            placeholder="student@example.com"
            autoComplete="off"
          />
        </label>

        <fieldset className="yk-scenario">
          <legend>Только для демонстрации макета: чем закончится платёж</legend>
          {SCENARIOS.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name="scenario"
                checked={scenario === item.id}
                onChange={() => setScenario(item.id)}
              />
              {item.label}
            </label>
          ))}
        </fieldset>

        <Button type="submit" variant="primary" className="w-100 yk-pay">
          Оплатить {formatPrice(order.total)}
        </Button>

        <div className="yk-secure">Платёж защищён ЮKassa</div>
        <div className="yk-terms">
          Нажимая «Оплатить», вы соглашаетесь с условиями оферты
        </div>

        <Link className="yk-back" to={`/bookings/${bookingId}/pay`}>
          ‹ Вернуться в HotelBook
        </Link>
      </form>
    </div>
  );
};
