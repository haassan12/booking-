import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import api from '../api/axios';
import ServiceCard from '../components/ServiceCard';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user?.role === 'provider') {
            navigate('/dashboard');
        } else if (user?.role === 'customer' && window.location.pathname === '/') {
            navigate('/services');
        }
    }, [user, navigate]);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const res = await api.get('/services/recommendations/');
                setRecommendations(res.data.results || res.data);
            } catch (err) {
                setError('Failed to load recommended services.');
            } finally {
                setLoading(false);
            }
        };
        fetchRecommendations();
    }, []);

    return (
        <div>
            {/* Hero Section */}
            <div className="hero-section text-white py-5 mb-5 rounded shadow-lg" style={{ background: 'linear-gradient(45deg, #001a33, #0d6efd)', border: 'none' }}>
                <Container>
                    <Row className="justify-content-center text-center">
                        <Col md={10}>
                            <h1 className="display-3 fw-bold mb-4">Find the Right Service for You</h1>
                            <p className="lead mb-5 opacity-75">
                                Book highly-rated professionals for your home, tutoring, and more. 
                                Instantly, securely, and seamlessly.
                            </p>
                            <Button as={Link} to="/services" variant="light" size="lg" className="fw-bold px-5 py-3 rounded-pill shadow">
                                Browse All Services
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </div>

            {/* Recommendations */}
            <div className="section-title mb-4 d-flex justify-content-between align-items-center">
                <h3 className="fw-bold mb-0">Top Recommended Services</h3>
                <Link to="/services" className="text-primary text-decoration-none fw-bold">View all →</Link>
            </div>
            
            {loading ? (
                <div className="text-center my-5"><Spinner animation="border" variant="primary" /></div>
            ) : error ? (
                <Alert variant="danger">{error}</Alert>
            ) : recommendations.length === 0 ? (
                <p className="text-muted text-center py-5">No recommendations available at this time.</p>
            ) : (
                <Row className="g-4">
                    {recommendations.map(service => (
                        <Col key={service.id} xs={12} sm={6} md={4} lg={3}>
                            <ServiceCard service={service} />
                        </Col>
                    ))}
                </Row>
            )}
        </div>
    );
};

export default Home;
