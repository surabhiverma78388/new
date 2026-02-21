import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import './Auth.css';

// Extract a readable string from axios errors
const extractError = (err) => {
    const data = err.response?.data;
    if (!data) return 'Something went wrong. Please try again.';
    if (typeof data === 'string') return data;
    if (data.errors?.length) return data.errors[0].defaultMessage;
    if (data.message) return data.message;
    return 'Login failed. Please check your credentials.';
};

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    // ─── Auto-dismiss error after 2 seconds ───────────────────────────────────
    useEffect(() => {
        if (!error) return;
        const t = setTimeout(() => setError(''), 2000);
        return () => clearTimeout(t);
    }, [error]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // — Client-side validation —
        if (!email.trim() || !password.trim()) {
            setError('Please enter your email and password.');
            return;
        }

        setLoading(true);
        try {
            const result = await login(email.trim(), password);
            if (result.success) {
                navigate('/dashboard');
            } else {
                setError(result.error || 'Invalid email or password.');
            }
        } catch (err) {
            setError(extractError(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <BackButton />
            <div className="auth-card">
                <div className="logo">
                    <h1>Welcome back! Sign in to continue</h1>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@banasthali.in or @gmail.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="input-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                            />
                            <button
                                type="button"
                                className="eye-btn"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ fontSize: '0.75rem', fontWeight: 'bold' }}
                            >
                                {showPassword ? 'HIDE' : 'SHOW'}
                            </button>
                        </div>
                        <div style={{ textAlign: 'right', marginTop: '8px' }}>
                            <Link
                                to="/forgot-password"
                                style={{ fontSize: '0.85rem', color: 'var(--primary-color, #007bff)', textDecoration: 'none' }}
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                <div className="divider"><span>or</span></div>

                <div className="links">
                    <p>Don't have an account? <Link to="/signup">Create Account</Link></p>
                    <p style={{ marginTop: '0.75rem' }}><Link to="/events">Browse Events →</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Login;
