import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, Spinner, Alert, ListGroup, Badge } from 'react-bootstrap';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    
    const [service, setService] = useState(null);
    const [reviews, setReviews] = useState([]);
    
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [notes, setNotes] = useState('');
    
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');

    useEffect(() => {
        const fetchServiceData = async () => {
            try {
                const [serviceRes, reviewsRes] = await Promise.all([
                    api.get(`/services/${id}/`),
                    api.get(`/reviews/?service=${id}`)
                ]);
                setService(serviceRes.data);
                setReviews(reviewsRes.data.results || reviewsRes.data);
            } catch (err) {
                setError('Failed to load service details.');
            } finally {
                setLoading(false);
            }
        };
        fetchServiceData();
    }, [id]);

    const handleBooking = async (e) => {
        e.preventDefault();
        
        if (!user) {
            navigate('/login');
            return;
        }

        if (user.role === 'provider') {
            setError('Service providers cannot make bookings.');
            return;
        }

        setError('');
        setMsg('');
        setBookingLoading(true);
        
        try {
            await api.post('/bookings/', {
                service_id: id,
                booking_date: date,
                booking_time: time,
                notes: notes
            });
            setMsg('Booking confirmed successfully!');
            setDate('');
            setTime('');
            setNotes('');
        } catch (err) {
            if (err.response?.data?.booking_time) {
                setError(err.response.data.booking_time);
            } else if (err.response?.data?.booking_date) {
                setError(err.response.data.booking_date[0]);
            } else {
                setError('Failed to book service. Please try again.');
            }
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) return <div className="text-center my-5"><Spinner animation="border" /></div>;
    if (!service) return <Alert variant="danger" className="mt-4">{error || 'Service not found.'}</Alert>;

    return (
        <Container>
            <Row className="g-4">
                {/* Service Details */}
                <Col md={7}>
                    <Card className="shadow-sm mb-4">
                        {service.image && (
                            <Card.Img variant="top" src={service.image} style={{ height: '300px', objectFit: 'cover' }} />
                        )}
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h2>{service.name}</h2>
                                <h3 className="text-primary mb-0">₹{service.price}</h3>
                            </div>
                            
                            <Badge bg="info" className="mb-3">{service.category?.name || "Service"}</Badge>
                            
                            <h5 className="mt-2">Description</h5>
                            <p className="text-muted">{service.description}</p>
                            
                            <Row className="text-muted mt-4">
                                <Col sm={6}><strong>Provider:</strong> {service.provider?.username}</Col>
                                <Col sm={6}><strong>Duration:</strong> {service.duration_minutes} mins</Col>
                                <Col sm={6}><strong>Rating:</strong> ★ {service.average_rating ? service.average_rating.toFixed(1) : 'No reviews yet'}</Col>
                                <Col sm={6}><strong>Total Bookings:</strong> {service.total_bookings}</Col>
                            </Row>
                        </Card.Body>
                    </Card>

                    {/* Reviews Section */}
                    <h4 className="mb-3">Reviews ({reviews.length})</h4>
                    {reviews.length === 0 ? (
                        <p className="text-muted">No reviews for this service yet.</p>
                    ) : (
                        <ListGroup className="shadow-sm mb-4">
                            {reviews.map(review => (
                                <ListGroup.Item key={review.id} className="p-3">
                                    <div className="d-flex justify-content-between">
                                        <strong>{review.user?.username}</strong>
                                        <span className="text-warning">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span>
                                    </div>
                                    <p className="mb-1 mt-2 text-muted">{review.comment}</p>
                                    <small className="text-muted">{new Date(review.created_at).toLocaleDateString()}</small>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </Col>

                {/* Booking Form Sidebar */}
                <Col md={5}>
                    <Card className="shadow-sm sticky-top" style={{ top: '80px', zIndex: 1 }}>
                        <Card.Header className="bg-primary text-white py-3">
                            <h4 className="mb-0 text-center">Book this Service</h4>
                        </Card.Header>
                        <Card.Body className="p-4">
                            {!service.is_available ? (
                                <Alert variant="warning">This service is currently unavailable.</Alert>
                            ) : user?.role === 'provider' ? (
                                <>
                                    <Alert variant="info">Service providers cannot book services. Please log in as a customer to make a booking.</Alert>
                                    {user?.username === service.provider?.username && (
                                        <Button as={Link} to={`/services/${service.id}/edit`} variant="warning" className="w-100 mt-2 fw-bold text-dark">
                                            Edit This Service
                                        </Button>
                                    )}
                                </>
                            ) : (
                                <Form onSubmit={handleBooking}>
                                    {error && <Alert variant="danger">{error}</Alert>}
                                    {msg && <Alert variant="success">{msg}</Alert>}

                                    <Form.Group className="mb-3">
                                        <Form.Label>Date</Form.Label>
                                        <Form.Control 
                                            type="date" 
                                            value={date} 
                                            onChange={e => setDate(e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                            required 
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Time</Form.Label>
                                        <Form.Control 
                                            type="time" 
                                            value={time} 
                                            onChange={e => setTime(e.target.value)}
                                            required 
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-4">
                                        <Form.Label>Special Notes (Optional)</Form.Label>
                                        <Form.Control 
                                            as="textarea" 
                                            rows={3} 
                                            placeholder="Any special requests?"
                                            value={notes} 
                                            onChange={e => setNotes(e.target.value)}
                                        />
                                    </Form.Group>

                                    <Button 
                                        variant="primary" 
                                        type="submit" 
                                        className="w-100 py-2 fw-bold" 
                                        disabled={bookingLoading}
                                    >
                                        {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                                    </Button>
                                    
                                    {!user && (
                                        <div className="text-center mt-3 small text-muted">
                                            You will be redirected to login first.
                                        </div>
                                    )}
                                </Form>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Booking;
