import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Form, Button, Alert, Card } from 'react-bootstrap';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        password2: '',
        role: 'customer'
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        // Clear specific error when user types
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: null });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        
        if (formData.password !== formData.password2) {
            setErrors({ password2: 'Passwords do not match' });
            return;
        }

        setLoading(true);
        try {
            const data = await register(formData);
            navigate(data?.user?.role === 'provider' ? '/dashboard' : '/');
        } catch (err) {
            if (err.response?.data) {
                setErrors(err.response.data);
            } else {
                setErrors({ non_field: 'Registration failed. Please try again.' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
                <Card className="shadow-sm mt-4 mb-5">
                    <Card.Body className="p-4 p-md-5">
                        <h2 className="text-center mb-4">Create an Account</h2>
                        
                        {errors.non_field && <Alert variant="danger">{errors.non_field}</Alert>}
                        
                        <Form onSubmit={handleSubmit}>
                            <Form.Group className="mb-3">
                                <Form.Label>Username</Form.Label>
                                <Form.Control name="username" value={formData.username} onChange={handleChange} required isInvalid={!!errors.username} />
                                <Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Email</Form.Label>
                                <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required isInvalid={!!errors.email} />
                                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Account Type</Form.Label>
                                <Form.Select name="role" value={formData.role} onChange={handleChange}>
                                    <option value="customer">Customer (I want to book services)</option>
                                    <option value="provider">Service Provider (I want to offer services)</option>
                                </Form.Select>
                            </Form.Group>

                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control type="password" name="password" value={formData.password} onChange={handleChange} required isInvalid={!!errors.password} minLength={8} />
                                    <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                                </div>
                                <div className="col-md-6 mb-4">
                                    <Form.Label>Confirm Password</Form.Label>
                                    <Form.Control type="password" name="password2" value={formData.password2} onChange={handleChange} required isInvalid={!!errors.password2} />
                                    <Form.Control.Feedback type="invalid">{errors.password2}</Form.Control.Feedback>
                                </div>
                            </div>

                            <Button variant="primary" type="submit" className="w-100 py-2 mb-3" disabled={loading}>
                                {loading ? 'Creating Account...' : 'Register'}
                            </Button>
                            
                            <div className="text-center">
                                Already have an account? <Link to="/login">Login here</Link>
                            </div>
                        </Form>
                    </Card.Body>
                </Card>
            </div>
        </div>
    );
};

export default Register;
