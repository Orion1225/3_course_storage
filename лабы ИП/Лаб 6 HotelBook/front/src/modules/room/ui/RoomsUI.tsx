import { Alert, Button, Card, Col, Container, Row, Spinner } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useHotel, useHotelSearch } from "@/modules/hotel";
import { imageSource } from "@/modules/file";
import { FILES_URL } from "@/shared/api";
import { isoToRu } from "@/shared/utils/date";

import { useRooms } from "../hooks/useRooms";
import { useRoomsFree } from "../hooks/useRoomsFree";
import type { Room } from "../types";

import "./style.css";

const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
        maximumFractionDigits: 0,
    }).format(price);
};

const MS_IN_DAY = 24 * 60 * 60 * 1000;

const countNights = (checkIn: string, checkOut: string) =>
    Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / MS_IN_DAY);

const nightsWord = (count: number) => {
    const lastTwo = count % 100;
    const last = count % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return "ночей";
    if (last === 1) return "ночь";
    if (last >= 2 && last <= 4) return "ночи";
    return "ночей";
};

export const RoomsUI = () => {
    const { hotelId } = useParams<{ hotelId: string }>();
    const navigate = useNavigate();

    const {
        hotel,
        isLoading: isHotelLoading,
        error: hotelError,
    } = useHotel(hotelId);

    const {
        rooms,
        isLoading: areRoomsLoading,
        error: roomsError,
    } = useRooms(hotelId);

    // Даты и число гостей берутся из условий поиска, введённых на главной странице
    const { applied } = useHotelSearch();
    const { checkIn, checkOut, guests } = applied;
    const {
        freeByRoom,
        hasDates,
        isLoading: isFreeLoading,
        error: freeError,
    } = useRoomsFree(hotelId, checkIn, checkOut);
    const nights = hasDates ? countNights(checkIn!, checkOut!) : 0;

    // Сколько номеров свободно именно на выбранные даты (без дат - общее число номеров типа)
    const getAvailability = (room: Room) => {
        const info = freeByRoom.get(String(room.id));
        if (hasDates && info) return `Свободных номеров на ваши даты: ${info.free} из ${info.total}`;
        if (hasDates && isFreeLoading) return "Проверяем наличие на ваши даты…";
        return `Всего номеров этого типа: ${room.availableCount}`;
    };

    const getButton = (room: Room) => {
        if (!room.available) return { disabled: true, label: "Номер недоступен" };
        if (guests && room.capacity < guests) return { disabled: true, label: "Не вмещает всех гостей" };
        const info = freeByRoom.get(String(room.id));
        if (hasDates && info && info.free === 0) {
            return { disabled: true, label: "Нет свободных номеров на эти даты" };
        }
        return { disabled: false, label: "Выбрать номер" };
    };

    const getTotalText = (room: Room) =>
        nights > 0
            ? `Итого за ${nights} ${nightsWord(nights)}: ${formatPrice(room.price * nights)}`
            : "Стоимость указана за одну ночь";

    const isLoading = isHotelLoading || areRoomsLoading;
    const error = hotelError || roomsError;

    return (
        <Container className="rooms-page py-4">
            <div className="rooms-back-link">
                <Link to="/" className="text-decoration-none">
                    ← На главную
                </Link>

                <span className="mx-2">/</span>

                <Link to="/hotels" className="text-decoration-none">
                    Управление отелями
                </Link>
            </div>

            {isLoading && (
                <div className="rooms-loading">
                    <Spinner animation="border" variant="primary" />

                    <p>Загружаем информацию об отеле и его номерах...</p>
                </div>
            )}

            {!isLoading && error && (
                <Alert variant="danger" className="mt-4">
                    Не удалось загрузить данные.

                    <div className="mt-2">
                        {error}
                    </div>

                    <div className="mt-2">
                        Проверьте, запущен ли Spring Boot.
                    </div>
                </Alert>
            )}

            {!isLoading && !error && (
                <>
                    <section className="rooms-hotel-header">
                        <div className="rooms-hotel-info">
                            <span className="rooms-section-label">
                                HOTELBOOK
                            </span>

                            <h1>{hotel.name}</h1>

                            <div className="rooms-hotel-location">
                                {hotel.city}, {hotel.address}
                            </div>

                            <div className="rooms-hotel-rating">
                                <span>★</span> {hotel.rating}
                            </div>

                            <p className="rooms-hotel-description">
                                {hotel.description}
                            </p>
                        </div>

                        {(hotel.imageId || hotel.image) && (
                            <div className="rooms-hotel-image-wrapper">
                                <img
                                    src={imageSource(hotel.imageId, hotel.image ? `/images/${hotel.image}` : undefined)}
                                    alt={hotel.name}
                                    className="rooms-hotel-image"
                                />
                            </div>
                        )}
                    </section>

                    <section className="rooms-list-section">
                        <div className="rooms-section-heading">
                            <div>
                                <span className="rooms-section-label">
                                    ВАРИАНТЫ ПРОЖИВАНИЯ
                                </span>

                                <h2>Номера отеля</h2>

                                <p>
                                    Выберите номер, подходящий для вашей поездки.
                                </p>
                            </div>
                            <div className="rooms-count">
                                Всего номеров: {rooms.length}
                            </div>
                        </div>

                        {hasDates ? (
                            <Alert
                                variant="info"
                                className="d-flex flex-wrap justify-content-between align-items-center"
                            >
                                <span>
                                    Ваши даты: {isoToRu(checkIn)} – {isoToRu(checkOut)} ({nights} {nightsWord(nights)})
                                    {guests ? `, гостей: ${guests}` : ""}
                                </span>
                                <Link to="/">Изменить на главной</Link>
                            </Alert>
                        ) : (
                            <Alert variant="secondary">
                                Даты проживания не выбраны, поэтому показано общее число номеров. Укажите даты на{" "}
                                <Link to="/">главной странице</Link> и нажмите «Найти отели», чтобы увидеть, сколько
                                номеров свободно.
                            </Alert>
                        )}

                        {freeError && (
                            <Alert variant="warning">Не удалось проверить наличие номеров: {freeError}</Alert>
                        )}

                        {rooms.length === 0 && (
                            <Alert variant="info">
                                У этого отеля пока нет добавленных номеров.
                            </Alert>
                        )}

                        {rooms.length > 0 && (
                            <Row className="g-4">
                                {rooms.map((room) => (
                                    <Col
                                        key={room.id}
                                        xs={12}
                                        md={6}
                                        xl={4}
                                    >
                                        <Card className="room-card h-100">
                                            
                                            <img
                                                src={imageSource(
                                                    room.imageId,
                                                    room.image ? `${FILES_URL}${room.image}` : undefined
                                                )}
                                                alt={room.type}
                                                className="room-card-image"
                                            />


                                            <div className="room-card-top">
                                                <span
                                                    className={
                                                        room.available
                                                            ? "room-status room-status-available"
                                                            : "room-status room-status-unavailable"
                                                    }
                                                >
                                                    {room.available
                                                        ? "Доступен"
                                                        : "Недоступен"}
                                                </span>
                                            </div>

                                            <Card.Body className="d-flex flex-column">
                                                <Card.Title className="room-card-title">
                                                    {room.type}
                                                </Card.Title>

                                                <div className="room-card-capacity">
                                                    👤 До {room.capacity}{" "}
                                                    {room.capacity === 1
                                                        ? "гостя"
                                                        : room.capacity >= 2 &&
                                                            room.capacity <= 4
                                                          ? "гостей"
                                                          : "гостей"}
                                                </div>

                                                <div className="room-card-availability">
                                                    {getAvailability(room)}
                                                </div>

                                                <div className="room-card-price">
                                                    {formatPrice(room.price)}
                                                    <span> / ночь</span>
                                                </div>

                                                <div className="room-card-total">
                                                    {getTotalText(room)}
                                                </div>

                                                <div className="mt-auto pt-3">
                                                    <Button
                                                        as="button"
                                                        variant="primary"
                                                        className="room-select-button w-100"
                                                        disabled={getButton(room).disabled}
                                                        onClick={() => {
                                                            navigate(
                                                                `/bookings/edit?hotelId=${room.hotelId}&roomId=${room.id}`
                                                            );
                                                        }}
                                                    >
                                                        {getButton(room).label}
                                                    </Button>
                                                </div>
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                ))}
                            </Row>
                        )}
                    </section>
                </>
            )}
        </Container>
    );
};