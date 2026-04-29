import { useLocation, Link } from 'react-router-dom';
import { Breadcrumb } from 'react-bootstrap';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Breadcrumbs = () => {
    const location = useLocation();
    const { user } = useContext(AuthContext);

    // Do not render breadcrumbs on root or landing
    if (location.pathname === '/' || (user && location.pathname === '/dashboard')) {
        return null;
    }

    // Split the pathname into segments and remove empty strings
    const rawSegments = location.pathname.split('/').filter((x) => x);
    
    const pathnames = rawSegments.filter(s => {
        if (user?.role === 'provider') {
            return s !== 'dashboard' && s !== 'services' && isNaN(s);
        }
        if (user?.role === 'customer') {
            return s !== 'services';
        }
        return true;
    });

    const formatSegment = (segment) => {
        if (!isNaN(segment)) return `Booking #${segment}`;
        const mapping = {
            'new': 'Add Service',
            'edit': 'Edit Service',
            'services': 'Services',
            'dashboard': 'Dashboard'
        };
        return mapping[segment.toLowerCase()] || segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    return (
        <Breadcrumb className="mb-4 bg-light px-3 py-2 rounded shadow-sm border-0" style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }}>
            <Breadcrumb.Item 
                linkAs={Link} 
                linkProps={{ to: user?.role === 'provider' ? "/dashboard" : (user?.role === 'customer' ? "/services" : "/") }}
                active={pathnames.length === 0}
            >
                {user?.role === 'provider' ? "Dashboard" : (user?.role === 'customer' ? "Services" : "Home")}
            </Breadcrumb.Item>
            
            {pathnames.map((value, index) => {
                const isLast = index === pathnames.length - 1;
                const label = formatSegment(value);

                return isLast ? (
                    <Breadcrumb.Item active key={value}>
                        {label}
                    </Breadcrumb.Item>
                ) : (
                    <Breadcrumb.Item linkAs={Link} linkProps={{ to: `/${value}` }} key={value}>
                        {label}
                    </Breadcrumb.Item>
                );
            })}
        </Breadcrumb>
    );
};

export default Breadcrumbs;
