import type { ReactNode } from "react";

import { formatPrice, type PaymentOrder } from "./usePaymentOrder";

interface OrderSummaryProps {
  order: PaymentOrder;
  // кнопка под суммой
  children?: ReactNode;
}

// Карточка с данными брони (справа на шагах бронирования)
export const OrderSummary = ({ order, children }: OrderSummaryProps) => (
  <aside className="pay-summary">
    <img
      className="pay-summary-image"
      src={order.image}
      alt={order.hotelName}
    />

    <div className="pay-summary-body">
      <h3>{order.hotelName || "Отель"}</h3>
      <div className="pay-summary-room">{order.roomType}</div>

      <dl className="pay-summary-rows">
        <div>
          <dt>Заезд</dt>
          <dd>{order.checkIn}</dd>
        </div>
        <div>
          <dt>Выезд</dt>
          <dd>{order.checkOut}</dd>
        </div>
        <div>
          <dt>
            {formatPrice(order.pricePerNight)} × {order.nights} ноч.
          </dt>
          <dd>{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <div className="pay-summary-total">
        <span>К оплате</span>
        <strong>{formatPrice(order.total)}</strong>
      </div>

      {children}
    </div>
  </aside>
);

export const Stepper = ({ step }: { step: 1 | 2 }) => (
  <ol className="pay-stepper">
    <li className={step === 1 ? "active" : "done"}>
      <span>{step === 1 ? "1" : "✓"}</span>
      Данные гостя
    </li>
    <li className="pay-stepper-line" />
    <li className={step === 2 ? "active" : ""}>
      <span>2</span>
      Оплата
    </li>
  </ol>
);
