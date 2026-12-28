import { Alert, Button, Card, Col, Container, Row, Spinner } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useHotel } from "@/modules/hotel";
import { imageSource } from "@/modules/file";
import { FILES_URL } from "@/shared/api";

import { useRooms } from "../hooks/useRooms";

import "./style.css";

const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
        maximumFractionDigits: 0,
    }).format(price);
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
                                                    * Свободных номеров: {room.availableCount}
                                                </div>

                                                <div className="room-card-price">
                                                    {formatPrice(room.price)}
                                                    <span> / ночь</span>
                                                </div>

                                                <div className="room-card-total">
                                                    Стоимость указана за одну ночь
                                                </div>

                                                <div className="mt-auto pt-3">
                                                    <Button
                                                        as="button"
                                                        variant="primary"
                                                        className="room-select-button w-100"
                                                        disabled={!room.available}
                                                        onClick={() => {
                                                            navigate(
                                                                `/bookings/edit?hotelId=${room.hotelId}&roomId=${room.id}`
                                                            );
                                                        }}
                                                    >
                                                        {room.available
                                                            ? "Выбрать номер"
                                                            : "Номер недоступен"}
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