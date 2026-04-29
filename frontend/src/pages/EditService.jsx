import { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Image } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const EditService = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        duration_minutes: '',
        category_id: ''
    });
    const [currentImage, setCurrentImage] = useState(null);
    const [image, setImage] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const catRes = await api.get('/services/categories/');
                setCategories(catRes.data.results || catRes.data);

                const serviceRes = await api.get(`/services/${id}/`);
                const svc = serviceRes.data;
                setFormData({
                    name: svc.name,
                    description: svc.description,
                    price: svc.price,
                    duration_minutes: svc.duration_minutes,
                    category_id: svc.category?.id || svc.category_id || ''
                });
                setCurrentImage(svc.image);
            } catch (err) {
                setError("Failed to load service details.");
            } finally {
                setInitialLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setImage(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (formData[key] !== null && formData[key] !== undefined) {
                data.append(key, formData[key]);
            }
        });
        
        if (image) {
            data.append('image', image);
        }

        try {
            await api.patch(`/services/${id}/`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to update service. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) return <Container className="py-5 text-center">Loading...</Container>;

    return (
        <Container className="py-4">
            <h2 className="mb-4">Edit Service</h2>
            <Card className="shadow-sm">
                <Card.Body className="p-4">
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Service Name</Form.Label>
                            <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
                        </Form.Group>
                        
                        <Form.Group className="mb-3">
                            <Form.Label>Category</Form.Label>
                            <Form.Select name="category_id" value={formData.category_id} onChange={handleChange} required>
                                <option value="">Select a category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control as="textarea" rows={3} name="description" value={formData.description} onChange={handleChange} required />
                        </Form.Group>

                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <Form.Label>Price (₹)</Form.Label>
                                <Form.Control type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} required />
                            </div>
                            <div className="col-md-6 mb-3">
                                <Form.Label>Duration (Minutes)</Form.Label>
                                <Form.Control type="number" name="duration_minutes" value={formData.duration_minutes} onChange={handleChange} required />
                            </div>
                        </div>

                        <Form.Group className="mb-4">
                            <Form.Label>Update Service Image</Form.Label>
                            {currentImage && (
                                <div className="mb-2">
                                    <Image src={currentImage} thumbnail style={{ maxHeight: '100px' }} />
                                </div>
                            )}
                            <Form.Control type="file" accept="image/*" onChange={handleImageChange} />
                            <Form.Text className="text-muted">Leave blank to keep the current image.</Form.Text>
                        </Form.Group>

                        <Button variant="primary" type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                        <Button variant="secondary" className="ms-2" onClick={() => navigate('/dashboard')}>
                            Cancel
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default EditService;
