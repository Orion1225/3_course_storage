import { useState } from "react";
import { Carousel, Image } from "react-bootstrap";

import "./style.css";

interface BannerProps {
    className?: string;
}

const BANNER_ITEMS = [
    {
        image: "/images/banner1.png",
        title: "Откройте для себя новые места",
        description:
            "Выбирайте отель и планируйте свою следующую поездку вместе с HotelBook.",
    },
    {
        image: "/images/banner2.png",
        title: "Комфорт начинается с правильного выбора",
        description:
            "Изучайте расположение, рейтинг и описание отелей.",
    },
    {
        image: "/images/banner3.png",
        title: "Ваше путешествие начинается здесь",
        description:
            "Найдите подходящий вариант проживания для своей поездки.",
    },
];

export const Banner = ({ className }: BannerProps) => {
    const [index, setIndex] = useState(0);

    const handleSelect = (selectedIndex: number) => {
        setIndex(selectedIndex);
    };

    return (
        <Carousel
            activeIndex={index}
            onSelect={handleSelect}
            className={className}
            interval={5000}
            pause="hover"
        >
            {BANNER_ITEMS.map((item) => (
                <Carousel.Item key={item.image}>
                    <Image
                        src={item.image}
                        className="d-block w-100"
                        alt={item.title}
                    />

                    <Carousel.Caption>
                        <h5>{item.title}</h5>
                        <p>{item.description}</p>
                    </Carousel.Caption>
                </Carousel.Item>
            ))}
        </Carousel>
    );
};