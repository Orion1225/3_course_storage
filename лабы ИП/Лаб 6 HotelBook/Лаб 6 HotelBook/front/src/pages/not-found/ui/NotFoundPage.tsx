import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";

export const NotFoundPage = () => {
    return (
        <>
            <h5>Страница не найдена</h5>
            <Link to="/">
                <Button>Вернуться на главную</Button>
            </Link>
        </>
    );
};
