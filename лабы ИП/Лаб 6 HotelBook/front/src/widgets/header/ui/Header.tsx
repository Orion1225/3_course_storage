import { Container, Nav, Navbar, NavbarBrand } from "react-bootstrap";
import { Backpack3 } from "react-bootstrap-icons";
import { NavLink } from "react-router-dom";

import { useAuth } from "@/modules/session";
import { ToastMenu } from "@/widgets/toast";
import { UserInfo } from "@/widgets/userinfo";
import "./style.css";

interface NavItem {
    to: string;
    label: string;
    // если указано, ссылка видна только пользователям с этой ролью
    role?: string;
}

const NAV_LINKS: NavItem[] = [
    { to: "/", label: "Главная" },
    { to: "/hotels", label: "Отели", role: "admin" },
    { to: "/rooms", label: "Номера", role: "admin" },
    { to: "/users", label: "Гости", role: "admin" },
    { to: "/bookings", label: "Бронирования", role: "admin" },
    { to: "/my-bookings", label: "Мои бронирования" },
    { to: "/profile", label: "Профиль", role: "user" },
];

export const Header = () => {
    const { user } = useAuth();
    const roles = new Set((user?.roles ?? []).map((role) => role.toLowerCase()));
    const links = NAV_LINKS.filter((link) => link.role === undefined || roles.has(link.role));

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
                            {links.map((link) => (
                                <Nav.Link key={link.to} to={link.to} as={NavLink}>
                                    {link.label}
                                </Nav.Link>
                            ))}
                        </Nav>
                        <ToastMenu />
                        <UserInfo />
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    );
};
