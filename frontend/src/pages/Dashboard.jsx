import { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Badge, Table, Button, Spinner } from 'react-bootstrap';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    
    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const bookingsRes = await api.get('/bookings/');
                setBookings(bookingsRes.data.results || bookingsRes.data);

                if (user?.role === 'provider') {
                    const servicesRes = await api.get('/services/my-services/');
                    setServices(servicesRes.data.results || servicesRes.data);
                }
            } catch (err) {
                console.error("Dashboard fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [user]);

    // ── Actions ─────────────────────────────────────────────────────────────

    const updateBookingStatus = async (id, status) => {
        setActionLoading(true);
        try {
            await api.patch(`/bookings/${id}/update-status/`, { status });
            const res = await api.get('/bookings/');
            setBookings(res.data);
        } catch (err) {
            alert("Failed to update status.");
        } finally {
            setActionLoading(false);
        }
    };

    const cancelBooking = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;
        setActionLoading(true);
        try {
            await api.patch(`/bookings/${id}/cancel/`);
            const res = await api.get('/bookings/');
            setBookings(res.data);
        } catch (err) {
            alert(err.response?.data?.detail || "Failed to cancel booking.");
        } finally {
            setActionLoading(false);
        }
    };

    const toggleServiceAvailability = async (id) => {
        setActionLoading(true);
        try {
            await api.patch(`/services/${id}/toggle-availability/`);
            const res = await api.get('/services/my-services/');
            setServices(res.data);
        } catch (err) {
            alert("Failed to update availability.");
        } finally {
            setActionLoading(false);
        }
    };

    // ── Chart Data Generation ───────────────────────────────────────────────

    // 1. Stats Calculation
    const totalBookings = bookings.length;
    const activeBookings = bookings.filter(b => ['pending', 'confirmed'].includes(b.status)).length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;

    // 2. Pie Chart Data: Bookings by Status
    const statusPieData = {
        labels: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
        datasets: [
            {
                data: [
                    bookings.filter(b => b.status === 'pending').length,
                    bookings.filter(b => b.status === 'confirmed').length,
                    completedBookings,
                    cancelledBookings,
                ],
                backgroundColor: ['#ffc107', '#0d6efd', '#198754', '#dc3545'],
                borderWidth: 1,
            },
        ],
    };

    // 3. Wave Chart Data: Bookings Trend Over Time
    const sortedBookings = [...bookings].sort((a, b) => new Date(a.booking_date) - new Date(b.booking_date));
    const datesCount = {};
    sortedBookings.forEach(b => {
        if (b.booking_date) {
            datesCount[b.booking_date] = (datesCount[b.booking_date] || 0) + 1;
        }
    });

    const waveData = {
        labels: Object.keys(datesCount).length > 0 ? Object.keys(datesCount) : ['No Data'],
        datasets: [
            {
                label: 'Bookings Trend',
                data: Object.keys(datesCount).length > 0 ? Object.values(datesCount) : [0],
                fill: true,
                backgroundColor: 'rgba(13, 110, 253, 0.2)', // Bootstrap primary color light
                borderColor: 'rgba(13, 110, 253, 1)',       // Bootstrap primary color solid
                tension: 0.4, // Creates the smooth wave curve
                pointRadius: 4,
            },
        ],
    };

    const waveOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Booking Timeline Analysis' },
        },
        scales: {
            y: { beginAtZero: true, ticks: { stepSize: 1 } }
        }
    };

    // ── Render Helpers ──────────────────────────────────────────────────────

    const getStatusBadge = (status) => {
        const colors = {
            'pending': 'warning text-dark',
            'confirmed': 'primary',
            'completed': 'success',
            'cancelled': 'danger'
        };
        return <Badge bg={colors[status] || 'secondary'}>{status.toUpperCase()}</Badge>;
    };

    if (loading) return <div className="text-center my-5"><Spinner animation="border" /></div>;

    return (
        <Container>
            <div className="d-flex justify-content-between align-items-end mb-4 border-bottom pb-3">
                <div>
                    <h2>My Dashboard</h2>
                    <p className="text-muted mb-0">Logged in as {user?.username} ({user?.role})</p>
                </div>
            </div>

            {/* --- Stats Overview Cards --- */}
            <Row className="mb-4 g-3">
                <Col md={3} sm={6}>
                    <Card className="shadow-sm text-center border-0 bg-primary text-white">
                        <Card.Body>
                            <h5>Total Bookings</h5>
                            <h2 className="mb-0">{totalBookings}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6}>
                    <Card className="shadow-sm text-center border-0 bg-info text-white">
                        <Card.Body>
                            <h5>Active Bookings</h5>
                            <h2 className="mb-0">{activeBookings}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6}>
                    <Card className="shadow-sm text-center border-0 bg-success text-white">
                        <Card.Body>
                            <h5>Completed</h5>
                            <h2 className="mb-0">{completedBookings}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6}>
                    <Card className="shadow-sm text-center border-0 bg-danger text-white">
                        <Card.Body>
                            <h5>Cancelled</h5>
                            <h2 className="mb-0">{cancelledBookings}</h2>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* --- Charts Section --- */}
            <Row className="mb-5 g-4">
                <Col md={4}>
                    <Card className="shadow-sm h-100">
                        <Card.Body className="d-flex flex-column align-items-center">
                            <h5 className="mb-3">Booking Status Distribution</h5>
                            {bookings.length > 0 ? (
                                <div style={{ width: '80%', margin: 'auto' }}>
                                    <Pie data={statusPieData} />
                                </div>
                            ) : (
                                <div className="text-center my-auto py-5 text-muted">
                                    No data to display
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={8}>
                    <Card className="shadow-sm h-100">
                        <Card.Body>
                            {bookings.length > 0 ? (
                                <Line data={waveData} options={waveOptions} />
                            ) : (
                                <div className="text-center my-5 py-5 text-muted border rounded bg-light">
                                    <h6 className="mb-0">Wave Analysis Placeholder</h6>
                                    <p className="small mb-0">Graphic will appear once you receive bookings.</p>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* --- Provider Section: Services Management --- */}
            {user?.role === 'provider' && (
                <div className="mb-5">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h4 className="mb-0">My Offered Services</h4>
                        <Button as={Link} to="/services/new" variant="primary" size="sm">
                            + Add New Service
                        </Button>
                    </div>
                    
                    <Card className="shadow-sm">
                        <Table hover responsive className="mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th>Service Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {services.length === 0 ? (
                                    <tr><td colSpan="5" className="text-center py-4">You haven't listed any services yet.</td></tr>
                                ) : (
                                    services.map(s => (
                                        <tr key={s.id} className="align-middle">
                                            <td><Link to={`/services/${s.id}`}>{s.name}</Link></td>
                                            <td>{s.category_name}</td>
                                            <td>₹{s.price}</td>
                                            <td>
                                                <Badge bg={s.is_available ? 'success' : 'secondary'}>
                                                    {s.is_available ? 'Active' : 'Hidden'}
                                                </Badge>
                                            </td>
                                            <td>
                                                <Button 
                                                    as={Link}
                                                    to={`/services/${s.id}/edit`}
                                                    variant="outline-primary" 
                                                    size="sm"
                                                    className="me-2"
                                                >
                                                    Edit
                                                </Button>
                                                <Button 
                                                    variant="outline-dark" 
                                                    size="sm"
                                                    disabled={actionLoading}
                                                    onClick={() => toggleServiceAvailability(s.id)}
                                                >
                                                    {s.is_available ? 'Hide' : 'Publish'}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </Table>
                    </Card>
                </div>
            )}

            {/* --- Bookings Table --- */}
            <div>
                <h4 className="mb-3">
                    {user?.role === 'provider' ? "Client Bookings for My Services" : "My Bookings"}
                </h4>
                
                <Card className="shadow-sm">
                    <Table hover responsive className="mb-0">
                        <thead className="bg-light">
                            <tr>
                                <th>Date & Time</th>
                                <th>Service</th>
                                <th>{user?.role === 'provider' ? 'Client' : 'Provider'}</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4">
                                        No bookings found. <Link to="/services">Browse services</Link>
                                    </td>
                                </tr>
                            ) : (
                                bookings.map(b => (
                                    <tr key={b.id} className="align-middle">
                                        <td>
                                            <strong>{b.booking_date}</strong><br/>
                                            <small className="text-muted">{b.booking_time}</small>
                                        </td>
                                        <td>
                                            <Link to={`/services/${b.service_detail?.id}`}>
                                                {b.service_detail?.name || 'Unknown Service'}
                                            </Link>
                                        </td>
                                        <td>
                                            {user?.role === 'provider' 
                                                ? b.user?.username 
                                                : b.service_detail?.provider_name}
                                        </td>
                                        <td>{getStatusBadge(b.status)}</td>
                                        <td>
                                            {/* Provider Actions */}
                                            {user?.role === 'provider' && b.status === 'pending' && (
                                                <Button variant="success" size="sm" className="me-2" disabled={actionLoading} onClick={() => updateBookingStatus(b.id, 'confirmed')}>
                                                    Confirm
                                                </Button>
                                            )}
                                            {user?.role === 'provider' && b.status === 'confirmed' && (
                                                <Button variant="info" size="sm" className="me-2 text-white" disabled={actionLoading} onClick={() => updateBookingStatus(b.id, 'completed')}>
                                                    Mark Done
                                                </Button>
                                            )}

                                            {/* Cancel Action */}
                                            {['pending', 'confirmed'].includes(b.status) && (
                                                <Button variant="danger" size="sm" disabled={actionLoading} onClick={() => cancelBooking(b.id)}>
                                                    Cancel
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </Card>
            </div>
        </Container>
    );
};

export default Dashboard;
