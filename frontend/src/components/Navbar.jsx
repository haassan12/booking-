import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Navbar as BsNavbar, Nav, Container, Button } from 'react-bootstrap';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <BsNavbar bg="dark" variant="dark" expand="lg" sticky="top" className="shadow-sm">
            <Container>
                <BsNavbar.Brand as={Link} to={user?.role === 'provider' ? "/dashboard" : (user?.role === 'customer' ? "/services" : "/")} className="fw-bold fs-3">
                    Smart<span className="text-primary">Booking</span>
                </BsNavbar.Brand>
                <BsNavbar.Toggle aria-controls="basic-navbar-nav" />
                <BsNavbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        {!user && (
                            <Nav.Link as={Link} to="/">Home</Nav.Link>
                        )}
                        <Nav.Link as={Link} to="/services">Services</Nav.Link>
                        {user && (
                            <Nav.Link as={Link} to="/dashboard">Dashboard</Nav.Link>
                        )}
                    </Nav>
                    <Nav>
                        {user ? (
                            <div className="d-flex align-items-center">
                                <span className="text-light me-3">
                                    Hello, {user.first_name || user.username} ({user.role})
                                </span>
                                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                                    Logout
                                </Button>
                            </div>
                        ) : (
                            <>
                                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                                <Nav.Link as={Link} to="/register">
                                    <Button variant="primary" size="sm">Register</Button>
                                </Nav.Link>
                            </>
                        )}
                    </Nav>
                </BsNavbar.Collapse>
            </Container>
        </BsNavbar>
    );
};

export default Navbar;
