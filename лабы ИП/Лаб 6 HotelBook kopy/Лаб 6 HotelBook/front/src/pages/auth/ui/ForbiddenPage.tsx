import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";

export const ForbiddenPage = () => {
    return (
        <>
            <h5>Доступ запрещен</h5>
            <Link to="/">
                <Button>Вернуться на главную</Button>
            </Link>
        </>
    );
};
