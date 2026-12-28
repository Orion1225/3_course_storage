import { useState } from "react";
import { Alert, Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import { useHotels } from "@/modules/hotel";
import { Banner } from "@/widgets/banner";
import { Pagination } from "@/widgets/pagination";

import "./style.css";

const HOTELS_PER_PAGE = 6;

export const MainPage = () => {
    const [page, setPage] = useState(1);
    const [city, setCity] = useState("");
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [guests, setGuests] = useState(2);

    const [searchCity, setSearchCity] = useState("");

    // Отели загружаются постранично (по 6 карточек), поиск по городу выполняет сервер
    const {
        hotels: filteredHotels,
        pages,
        isLoading,
        error,
    } = useHotels(page, { city: searchCity.trim(), size: HOTELS_PER_PAGE });

    const today = new Date().toISOString().split("T")[0];

    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (checkIn && checkOut && checkOut <= checkIn) {
            alert("Дата выезда должна быть позже даты заезда.");
            return;
        }

        if (guests < 1) {
            alert("Количество гостей должно быть не меньше одного.");
            return;
        }

        setSearchCity(city);
        setPage(1);
    };

    const handleResetSearch = () => {
        setCity("");
        setCheckIn("");
        setCheckOut("");
        setGuests(2);
        setSearchCity("");
        setPage(1);
    };

    return (
        <div className="hotelbook-page">
            {/* Главный баннер */}
            <Banner className="hotelbook-banner" />

            {/* Форма поиска */}
            <section className="search-section">
                <div className="search-heading">
                    <span className="section-label">HOTELBOOK</span>

                    <h1>Найдите отель для своей поездки</h1>

                    <p>
                        Выбирайте подходящий отель, планируйте отдых
                        и находите комфортное место для проживания.
                    </p>
                </div>

                <Form className="search-form" onSubmit={handleSearch}>
                    <Row className="g-3 align-items-end">
                        <Col xs={12} md={6} lg={3}>
                            <Form.Group controlId="searchCity">
                                <Form.Label>Город</Form.Label>

                                <Form.Control
                                    type="text"
                                    placeholder="Например, Санкт-Петербург"
                                    value={city}
                                    onChange={(event) =>
                                        setCity(event.target.value)
                                    }
                                />
                            </Form.Group>
                        </Col>

                        <Col xs={12} md={6} lg={2}>
                            <Form.Group controlId="checkIn">
                                <Form.Label>Дата заезда</Form.Label>

                                <Form.Control
                                    type="date"
                                    min={today}
                                    value={checkIn}
                                    onChange={(event) =>
                                        setCheckIn(event.target.value)
                                    }
                                />
                            </Form.Group>
                        </Col>

                        <Col xs={12} md={6} lg={2}>
                            <Form.Group controlId="checkOut">
                                <Form.Label>Дата выезда</Form.Label>

                                <Form.Control
                                    type="date"
                                    min={checkIn || today}
                                    value={checkOut}
                                    onChange={(event) =>
                                        setCheckOut(event.target.value)
                                    }
                                />
                            </Form.Group>
                        </Col>

                        <Col xs={12} md={6} lg={2}>
                            <Form.Group controlId="guests">
                                <Form.Label>Количество гостей</Form.Label>

                                <Form.Select
                                    value={guests}
                                    onChange={(event) =>
                                        setGuests(Number(event.target.value))
                                    }
                                >
                                    <option value={1}>1 гость</option>
                                    <option value={2}>2 гостя</option>
                                    <option value={3}>3 гостя</option>
                                    <option value={4}>4 гостя</option>
                                    <option value={5}>5 гостей</option>
                                    <option value={6}>6 гостей</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col xs={12} lg={3}>
                            <div className="search-buttons">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    className="search-button"
                                >
                                    Найти отели
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Form>
            </section>

            {/* Популярные отели */}
            <section className="hotels-section">
                <div className="section-heading">
                    <div>
                        <span className="section-label">
                            ВЫБИРАЙТЕ ЛУЧШЕЕ
                        </span>

                        <h2>
                            {searchCity.trim()
                                ? `Отели: ${searchCity}`
                                : "Популярные отели"}
                        </h2>

                        <p>
                            Подберите подходящий вариант для комфортного отдыха.
                        </p>
                    </div>

                    <Link to="/hotels" className="all-hotels-link">
                        Все отели →
                    </Link>
                </div>

                {isLoading && (
                    <div className="hotels-loading">
                        <Spinner animation="border" variant="primary" />

                        <p>Загружаем отели...</p>
                    </div>
                )}

                {error && (
                    <Alert variant="danger">
                        Не удалось загрузить отели: {error}
                        <br />
                        Убедитесь, что сервер запущен (npm run server).
                    </Alert>
                )}

                {!isLoading && !error && filteredHotels.length === 0 && (
                    <Alert variant="info">
                        {searchCity.trim()
                            ? "В выбранном городе отели не найдены."
                            : "Пока нет доступных отелей."}

                        {searchCity.trim() && (
                            <div className="mt-3">
                                <Button
                                variant="outline-primary"
                                    onClick={handleResetSearch}
                                >
                                    Показать все отели
                                </Button>
                            </div>
                        )}
                    </Alert>
                )}

                {!isLoading && !error && filteredHotels.length > 0 && (
                    <Row className="g-4">
                        {filteredHotels.map((hotel) => (
                            <Col
                                key={hotel.id}
                                xs={12}
                                sm={6}
                                lg={4}
                            >
                                <Card className="hotel-card h-100">
                                    <div className="hotel-card-image-wrapper">
                                        <Card.Img
                                            variant="top"
                                            src={
                                                hotel.image
                                                    ? `/images/${hotel.image}`
                                                    : "/images/banner1.png"
                                            } 
                                            alt={hotel.name}
                                            className="hotel-card-image"
                                        />

                                        <span className="hotel-rating">
                                            ★ {hotel.rating}
                                        </span>
                                    </div>

                                    <Card.Body className="d-flex flex-column">
                                        <Card.Title className="hotel-card-title">
                                            {hotel.name}
                                        </Card.Title>

                                        <div className="hotel-card-city">
                                            {hotel.city}
                                        </div>

                                        <div className="hotel-card-address">
                                            {hotel.address}
                                        </div>

                                        <Card.Text className="hotel-card-description">
                                            {hotel.description}
                                        </Card.Text>


                                        <div className="mt-auto pt-3">
                                            <Link
                                                to={`/hotels/${hotel.id}/rooms`}
                                                className="btn btn-outline-primary hotel-details-button"
                                            >
                                                Подробнее
                                            </Link>
                                                
                                        </div>
                                        
                                       

                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}

                <Pagination page={page} total={pages} onChange={setPage} />
            </section>

            {/* Информационный блок */}
            <section className="advantages-section">
                <h2>Почему HotelBook?</h2>
                <Row className="g-4">
                    <Col md={4}>
                        <div className="advantage-item">
                            <div className="advantage-icon">⌕</div>

                            <h3>Удобный поиск</h3>

                            <p>
                                Находите отели в нужном городе
                                и выбирайте подходящие варианты.
                            </p>
                        </div>
                    </Col>

                    <Col md={4}>
                        <div className="advantage-item">
                            <div className="advantage-icon">★</div>

                            <h3>Информация об отелях</h3>

                            <p>
                                Изучайте рейтинги, описания
                                и расположение отелей.
                            </p>
                        </div>
                    </Col>

                    <Col md={4}>
                        <div className="advantage-item">
                            <div className="advantage-icon">✓</div>

                            <h3>Планирование поездки</h3>

                            <p>
                                Подбирайте место проживания
                                с учётом своих предпочтений.
                            </p>
                        </div>
                    </Col>
                </Row>
            </section>
        </div>
    );
};