import { useState, useEffect, useContext } from 'react';
import { Row, Col, Form, Spinner, Alert, Pagination } from 'react-bootstrap';
import api from '../api/axios';
import ServiceCard from '../components/ServiceCard';
import { AuthContext } from '../context/AuthContext';

const Services = () => {
    const { user } = useContext(AuthContext);
    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Filters and Pagination
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleCategoryChange = (e) => {
        setCategory(e.target.value);
        setPage(1);
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
            window.scrollTo(0, 0);
        }
    };

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/services/categories/');
                setCategories(res.data.results || res.data);
            } catch (err) {
                console.error("Failed to load categories");
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchServices = async () => {
            setLoading(true);
            try {
                let url = `/services/?available=true&page=${page}`;
                if (search) url += `&search=${search}`;
                if (category) url += `&category=${category}`;
                
                const res = await api.get(url);
                setServices(res.data.results || res.data);
                if (res.data.count) {
                    setTotalPages(Math.ceil(res.data.count / 10)); // Assuming PAGE_SIZE = 10
                } else {
                    setTotalPages(1);
                }
                setError('');
            } catch (err) {
                setError('Failed to load services.');
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchServices, 300); // Debounce search
        return () => clearTimeout(debounce);
    }, [search, category, page]);

    return (
        <div>
            <h2 className="mb-4">Browse Services</h2>
            
            {/* Filters */}
            <Row className="mb-4 g-3 bg-white p-3 rounded shadow-sm">
                <Col md={8}>
                    <Form.Control 
                        type="text" 
                        placeholder="Search services (e.g. cleaning, tutoring)..."
                        value={search}
                        onChange={handleSearchChange}
                    />
                </Col>
                <Col md={4}>
                    <Form.Select value={category} onChange={handleCategoryChange}>
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </Form.Select>
                </Col>
            </Row>

            {/* Results */}
            {error && <Alert variant="danger">{error}</Alert>}
            
            {loading ? (
                <div className="text-center my-5"><Spinner animation="border" variant="primary" /></div>
            ) : services.length === 0 ? (
                <div className="text-center my-5 py-5 bg-white rounded">
                    <h4 className="text-muted">No services found matching your criteria.</h4>
                </div>
            ) : (
                <>
                    <Row className="g-4">
                        {services.map(service => (
                            <Col key={service.id} xs={12} sm={6} md={4} lg={3}>
                                <ServiceCard service={service} />
                            </Col>
                        ))}
                    </Row>

                    {/* Pagination Controls */}
                    {!loading && totalPages > 1 && user?.role !== 'provider' && (
                        <div className="d-flex justify-content-center mt-5">
                            <Pagination>
                                <Pagination.First onClick={() => handlePageChange(1)} disabled={page === 1} />
                                <Pagination.Prev onClick={() => handlePageChange(page - 1)} disabled={page === 1} />
                                
                                {[...Array(totalPages)].map((_, i) => {
                                    const pageNum = i + 1;
                                    // Show limited pages logic (e.g. +/- 2 from current)
                                    if (pageNum === 1 || pageNum === totalPages || (pageNum >= page - 2 && pageNum <= page + 2)) {
                                        return (
                                            <Pagination.Item 
                                                key={pageNum} 
                                                active={pageNum === page}
                                                onClick={() => handlePageChange(pageNum)}
                                            >
                                                {pageNum}
                                            </Pagination.Item>
                                        );
                                    } else if (pageNum === page - 3 || pageNum === page + 3) {
                                        return <Pagination.Ellipsis key={pageNum} disabled />;
                                    }
                                    return null;
                                })}
                                
                                <Pagination.Next onClick={() => handlePageChange(page + 1)} disabled={page === totalPages} />
                                <Pagination.Last onClick={() => handlePageChange(totalPages)} disabled={page === totalPages} />
                            </Pagination>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Services;
