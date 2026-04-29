import { useContext, useEffect } from 'react';
import { Container, Button, Row, Col } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import './Landing.css';

const Landing = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            if (user.role === 'provider') navigate('/dashboard');
            else navigate('/services');
        }
    }, [user, navigate]);

    return (
        <div className="landing-wrapper">
            {/* 3D Background Elements */}
            <div className="area">
                <ul className="circles">
                    <li></li><li></li><li></li><li></li><li></li>
                    <li></li><li></li><li></li><li></li><li></li>
                </ul>
            </div>

            <Container className="landing-content d-flex flex-column align-items-center justify-content-center text-center py-5">
                <motion.div
                    initial={{ opacity: 0, y: 50, rotateX: -30 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="hero-section mb-5"
                >
                    <h1 className="display-1 fw-bold main-title mb-4">
                        Smart<span className="text-primary">Booking</span>
                    </h1>
                    <p className="lead fs-3 text-light-50 mb-5 max-w-700">
                        The futuristic ecosystem for professional services. 
                        Elegance meets efficiency in every appointment.
                    </p>
                    
                    <div className="d-flex gap-4 justify-content-center flex-wrap">
                        <Button 
                            as={Link} 
                            to="/login" 
                            variant="primary" 
                            size="lg" 
                            className="px-5 py-3 rounded-pill fw-bold shadow-lg transform-hover"
                        >
                            Get Started
                        </Button>
                        <Button 
                            as={Link} 
                            to="/register" 
                            variant="outline-light" 
                            size="lg" 
                            className="px-5 py-3 rounded-pill fw-bold shadow-lg transform-hover"
                        >
                            Join as Provider
                        </Button>
                    </div>
                </motion.div>

                {/* 3D Feature Cards Section */}
                <Row className="g-4 mt-5 pt-5 w-100 feature-grid">
                    {[
                        { title: "Smart Scheduling", icon: "📅", desc: "Automated booking windows with precise slot management." },
                        { title: "Wave Analytics", icon: "📈", desc: "Real-time performance tracking with advanced spline visualization." },
                        { title: "Secure Payments", icon: "₹", desc: "Localized currency support with instant verification." }
                    ].map((feature, i) => (
                        <Col key={i} md={4}>
                            <motion.div
                                initial={{ opacity: 0, rotateY: 45, translateZ: -100 }}
                                whileInView={{ opacity: 1, rotateY: 0, translateZ: 0 }}
                                transition={{ delay: i * 0.2, duration: 0.8 }}
                                viewport={{ once: true }}
                                className="glass-card p-5 h-100 d-flex flex-column align-items-center justify-content-center"
                            >
                                <div className="feature-icon mb-4 display-4">{feature.icon}</div>
                                <h3 className="mb-3">{feature.title}</h3>
                                <p className="text-light-50 mb-0">{feature.desc}</p>
                            </motion.div>
                        </Col>
                    ))}
                </Row>
            </Container>

            {/* Scrolling Indicator */}
            <div className="scroll-indicator">
                <div className="mouse">
                    <div className="wheel"></div>
                </div>
            </div>
        </div>
    );
};

export default Landing;
