import { useBooking } from "@/modules/booking";
import { imageSource } from "@/modules/file";
import { useHotel } from "@/modules/hotel";
import { useRoom } from "@/modules/room";
import { isoToRu } from "@/shared/utils/date";

const MS_IN_DAY = 24 * 60 * 60 * 1000;

export const formatPrice = (value: number): string =>
  `${value.toLocaleString("ru-RU")} ₽`;

// Данные заказа для страниц оплаты: бронирование + его отель и номер
export const usePaymentOrder = (bookingId?: string) => {
  const { booking, isLoading, error } = useBooking(bookingId);
  const { hotel } = useHotel(booking.hotelId || undefined);
  const { room } = useRoom(booking.roomId || undefined);

  const nights = Math.max(
    0,
    Math.round(
      (new Date(booking.checkIn ?? "").getTime() -
        new Date(booking.checkOut ?? "").getTime()) /
        -MS_IN_DAY,
    ),
  );

  return {
    isLoading,
    error,
    id: bookingId ?? "",
    hotelName: hotel.name,
    roomType: room.type,
    guests: booking.guests ?? 1,
    checkIn: isoToRu(booking.checkIn),
    checkOut: isoToRu(booking.checkOut),
    nights,
    pricePerNight: room.price,
    total: booking.totalPrice ?? 0,
    image: imageSource(
      hotel.imageId,
      hotel.image ? `/images/${hotel.image}` : undefined,
    ),
  };
};

export type PaymentOrder = ReturnType<typeof usePaymentOrder>;
