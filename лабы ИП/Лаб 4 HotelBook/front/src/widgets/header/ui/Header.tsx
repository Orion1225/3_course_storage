import { Container, Nav, Navbar, NavbarBrand } from "react-bootstrap";
import { Backpack3 } from "react-bootstrap-icons";
import { NavLink } from "react-router-dom";

import { ToastMenu } from "@/widgets/toast";
import "./style.css";

interface NavItem {
    to: string;
    label: string;
}

const NAV_LINKS: NavItem[] = [
    { to: "/", label: "Главная" },
    { to: "/hotels", label: "Отели" },
    { to: "/rooms", label: "Номера" },
    { to: "/users", label: "Пользователи" },
    { to: "/bookings", label: "Бронирования" },
];

export const Header = () => {
    return (
        <header>
            <Navbar expand="md" variant="dark">
                <Container fluid>
                    <NavbarBrand to="/" as={NavLink}>
                        <Backpack3 />
                        Мой сайт
                    </NavbarBrand>
                    <Navbar.Toggle aria-controls="navbar-nav" />
                    <Navbar.Collapse id="navbar-nav" className="justify-content-end">
                        <Nav>
                            {NAV_LINKS.map((link) => (
                                <Nav.Link key={link.to} to={link.to} as={NavLink}>
                                    {link.label}
                                </Nav.Link>
                            ))}
                        </Nav>
                        <ToastMenu />
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    );
};
