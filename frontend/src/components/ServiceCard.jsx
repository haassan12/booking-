import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const ServiceCard = ({ service }) => {
    const { user } = useContext(AuthContext);
    return (
        <Card className="h-100 service-card">
            {service.image ? (
                <Card.Img 
                    variant="top" 
                    src={service.image} 
                    style={{ height: '200px', objectFit: 'cover' }}
                />
            ) : (
                <div 
                    className="bg-light d-flex align-items-center justify-content-center" 
                    style={{ height: '200px' }}
                >
                    <span className="text-secondary">No Image</span>
                </div>
            )}
            
            <Card.Body className="d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <Card.Title className="mb-0 text-truncate" title={service.name}>
                        {service.name}
                    </Card.Title>
                    <Badge bg="primary">₹{service.price}</Badge>
                </div>
                
                <Card.Subtitle className="mb-2 text-muted small">
                    {service.category_name} • by {service.provider_name}
                </Card.Subtitle>
                
                <Card.Text className="text-truncate flex-grow-1" style={{ WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', whiteSpace: 'normal' }}>
                    {service.description || "No description provided."}
                </Card.Text>
                
                <div className="d-flex justify-content-between align-items-center mt-3">
                    <div className="small text-warning fw-bold">
                        ★ {service.average_rating || service.avg_rating ? (service.average_rating || service.avg_rating).toFixed(1) : 'New'}
                    </div>
                    <div className="d-flex align-items-center">
                        {user?.username === service.provider_name && (
                            <Button as={Link} to={`/services/${service.id}/edit`} variant="warning" size="sm" className="me-2 text-dark fw-bold">
                                Edit
                            </Button>
                        )}
                        {service.is_available ? (
                            <Button as={Link} to={`/services/${service.id}`} variant="outline-primary" size="sm">
                                View Details
                            </Button>
                        ) : (
                            <Badge bg="secondary">Unavailable</Badge>
                        )}
                    </div>
                </div>
            </Card.Body>
        </Card>
    );
};

export default ServiceCard;
