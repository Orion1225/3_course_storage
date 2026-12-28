import { useState } from "react";
import { Alert, Button, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import { imageSource } from "@/modules/file";
import { useHotels } from "@/modules/hotel";
import type { HotelFilters } from "@/modules/hotel";
import { Pagination } from "@/widgets/pagination";

import "./style.css";

const HOTELS_PER_PAGE = 6;

// Быстрый выбор города (блок «Популярные города»)
const POPULAR_CITIES = ["Ульяновск", "Казань", "Самара", "Москва"];

export const MainPage = () => {
  const [page, setPage] = useState(1);

  // Значения полей формы; на сервер они уходят только после нажатия «Найти отели»
  const [city, setCity] = useState("");
  const [minRating, setMinRating] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("");

  const [applied, setApplied] = useState<HotelFilters>({});

  // Отели загружаются постранично (по 6 карточек), отбор выполняет сервер
  const {
    hotels: filteredHotels,
    pages,
    isLoading,
    error,
  } = useHotels(page, { ...applied, size: HOTELS_PER_PAGE });

  const today = new Date().toISOString().split("T")[0];

  const isFiltered = Object.values(applied).some(
    (value) => value !== undefined && value !== "",
  );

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

  const handleCityClick = (name: string) => {
    setCity(name);
    setApplied({ city: name });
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
      {/* Голубой блок с поиском */}
      <section className="hb-hero">
        <div className="hb-container">
          <h1>Найдите идеальный отель</h1>
          <p>Сравнивайте цены, выбирайте номер и бронируйте онлайн</p>

          <form className="hb-search" onSubmit={handleSearch}>
            <label
              className="hb-search-field hb-search-city"
              htmlFor="searchCity"
            >
              <span>Город</span>
              <input
                id="searchCity"
                type="text"
                placeholder="Например, Ульяновск"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              />
            </label>

            <label className="hb-search-field" htmlFor="checkIn">
              <span>Заезд</span>
              <input
                id="checkIn"
                type="date"
                min={today}
                value={checkIn}
                onChange={(event) => setCheckIn(event.target.value)}
              />
            </label>

            <label className="hb-search-field" htmlFor="checkOut">
              <span>Выезд</span>
              <input
                id="checkOut"
                type="date"
                min={checkIn || today}
                value={checkOut}
                onChange={(event) => setCheckOut(event.target.value)}
              />
            </label>

            <label className="hb-search-field" htmlFor="guests">
              <span>Гости</span>
              <select
                id="guests"
                value={guests}
                onChange={(event) => setGuests(event.target.value)}
              >
                <option value="">Любое</option>
                <option value="1">1 гость</option>
                <option value="2">2 гостя</option>
                <option value="3">3 гостя</option>
                <option value="4">4 гостя</option>
                <option value="5">5 гостей</option>
                <option value="6">6 гостей</option>
              </select>
            </label>

            <label className="hb-search-field" htmlFor="minRating">
              <span>Рейтинг от</span>
              <select
                id="minRating"
                value={minRating}
                onChange={(event) => setMinRating(event.target.value)}
              >
                <option value="">Любой</option>
                <option value="3">3.0 и выше</option>
                <option value="4">4.0 и выше</option>
                <option value="4.5">4.5 и выше</option>
              </select>
            </label>

            <div className="hb-search-actions">
              <Button
                type="submit"
                variant="primary"
                className="hb-search-button"
              >
                Найти
              </Button>
              {isFiltered && (
                <Button
                  type="button"
                  variant="outline-secondary"
                  onClick={handleResetSearch}
                >
                  Сбросить
                </Button>
              )}
            </div>
          </form>
        </div>
      </section>

      <div className="hb-container hb-main-content">
        {/* Популярные города */}
        <section className="hb-section">
          <div className="hb-section-head">
            <h2>Популярные города</h2>
            {isFiltered && (
              <button
                type="button"
                className="hb-link-button"
                onClick={handleResetSearch}
              >
                Все города
              </button>
            )}
          </div>

          <div className="hb-cities">
            {POPULAR_CITIES.map((name) => (
              <button
                key={name}
                type="button"
                className="hb-city"
                onClick={() => handleCityClick(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        {/* Отели */}
        <section className="hb-section">
          <div className="hb-section-head">
            <h2>{isFiltered ? "Результаты поиска" : "Отели"}</h2>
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
                  <Button variant="outline-primary" onClick={handleResetSearch}>
                    Показать все отели
                  </Button>
                </div>
              )}
            </Alert>
          )}

          {!isLoading && !error && filteredHotels.length > 0 && (
            <div className="hb-hotels">
              {filteredHotels.map((hotel) => (
                <Link
                  key={hotel.id}
                  to={`/hotels/${hotel.id}/rooms`}
                  className="hb-hotel-card"
                >
                  <img
                    className="hb-hotel-image"
                    src={imageSource(
                      hotel.imageId,
                      hotel.image ? `/images/${hotel.image}` : undefined,
                    )}
                    alt={hotel.name}
                  />

                  <div className="hb-hotel-body">
                    <h3>{hotel.name}</h3>
                    <div className="hb-hotel-address">
                      {hotel.city}, {hotel.address}
                    </div>

                    <div className="hb-hotel-bottom">
                      <span className="hb-hotel-rating">★ {hotel.rating}</span>
                      <span className="hb-hotel-more">Выбрать номер →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <Pagination page={page} total={pages} onChange={setPage} />
        </section>
      </div>
    </div>
  );
};
