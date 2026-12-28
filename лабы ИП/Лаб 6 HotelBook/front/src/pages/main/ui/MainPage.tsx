import { Alert, Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import { imageSource } from "@/modules/file";
import { useHotels, useHotelSearch } from "@/modules/hotel";
import type { HotelFilters } from "@/modules/hotel";
import { Banner } from "@/widgets/banner";
import { Pagination } from "@/widgets/pagination";

import "./style.css";

const HOTELS_PER_PAGE = 6;

export const MainPage = () => {
    // Условия поиска хранятся в общем контексте: они сохраняются при переходах между страницами
    const { form, applied, page, setField, setApplied, setPage } = useHotelSearch();
    const { city, minRating, checkIn, checkOut, guests } = form;
    const setCity = (value: string) => setField("city", value);
    const setMinRating = (value: string) => setField("minRating", value);
    const setCheckIn = (value: string) => setField("checkIn", value);
    const setCheckOut = (value: string) => setField("checkOut", value);
    const setGuests = (value: string) => setField("guests", value);

    // Отели загружаются постранично (по 6 карточек), отбор выполняет сервер
    const {
        hotels: filteredHotels,
        pages,
        isLoading,
        error,
    } = useHotels(page, { ...applied, size: HOTELS_PER_PAGE });

    const today = new Date().toISOString().split("T")[0];

    const isFiltered = Object.values(applied).some((value) => value !== undefined && value !== "");

    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (Boolean(checkIn) !== Boolean(checkOut)) {
            alert("Укажите обе даты: заезда и выезда.");
            return;
        }

        if (checkIn && checkOut && checkOut <= checkIn) {
            alert("Дата выезда должна быть позже даты заезда.");
            return;
        }

        setApplied({
            city: city.trim() || undefined,
            minRating: minRating ? Number(minRating) : undefined,
            checkIn: checkIn || undefined,
            checkOut: checkOut || undefined,
            guests: guests ? Number(guests) : undefined,
        });
        setPage(1);
    };

    const handleResetSearch = () => {
        setCity("");
        setMinRating("");
        setCheckIn("");
        setCheckOut("");
        setGuests("");
        setApplied({});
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
                                        setGuests(event.target.value)
                                    }
                                >
                                    <option value="">Любое</option>
                                    <option value="1">1 гость</option>
                                    <option value="2">2 гостя</option>
                                    <option value="3">3 гостя</option>
                                    <option value="4">4 гостя</option>
                                    <option value="5">5 гостей</option>
                                    <option value="6">6 гостей</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col xs={12} md={6} lg={2}>
                            <Form.Group controlId="minRating">
                                <Form.Label>Рейтинг от</Form.Label>
                                <Form.Select
                                    value={minRating}
                                    onChange={(event) =>
                                        setMinRating(event.target.value)
                                    }
                                >
                                    <option value="">Любой</option>
                                    <option value="3">3.0 и выше</option>
                                    <option value="4">4.0 и выше</option>
                                    <option value="4.5">4.5 и выше</option>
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
                                {isFiltered && (
                                    <Button
                                        type="button"
                                        variant="outline-secondary"
                                        className="ms-2"
                                        onClick={handleResetSearch}
                                    >
                                        Сбросить
                                    </Button>
                                )}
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
                            {isFiltered
                                ? "Результаты поиска"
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
                        {isFiltered
                            ? "По вашему запросу отели не найдены. Измените условия поиска."
                            : "Пока нет доступных отелей."}

                        {isFiltered && (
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
                                            src={imageSource(
                                                hotel.imageId,
                                                hotel.image
                                                    ? `/images/${hotel.image}`
                                                    : undefined
                                            )}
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