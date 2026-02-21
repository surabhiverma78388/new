import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import axios from 'axios';
import './Auth.css';

// ─── Password validation rules ────────────────────────────────────────────────
const validatePassword = (pwd) => {
    if (!pwd || pwd.length < 8) return 'Password must be at least 8 characters long.';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain at least 1 uppercase letter.';
    if (!/[^A-Za-z0-9]/.test(pwd)) return 'Password must contain at least 1 special character.';
    return null; // valid
};

// ─── Extract a readable string from axios errors ──────────────────────────────
const extractError = (err) => {
    const data = err.response?.data;
    if (!data) return 'Something went wrong. Please try again.';
    if (typeof data === 'string') return data;
    // Spring @Valid returns { errors: [{ defaultMessage }] } or { message }
    if (data.errors?.length) return data.errors[0].defaultMessage;
    if (data.message) return data.message;
    return JSON.stringify(data);
};

const Signup = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'STUDENT',
        clubId: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const [otp, setOtp] = useState('');
    const [showOtpField, setShowOtpField] = useState(false);

    const { signup } = useAuth();
    const navigate = useNavigate();

    // ─── Auto-dismiss alerts after 2 seconds ──────────────────────────────────
    useEffect(() => {
        if (!error) return;
        const t = setTimeout(() => setError(''), 2000);
        return () => clearTimeout(t);
    }, [error]);

    useEffect(() => {
        if (!success) return;
        const t = setTimeout(() => setSuccess(''), 2000);
        return () => clearTimeout(t);
    }, [success]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // ─── Step 1: Validate + request OTP ───────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // — Frontend validations —
        if (!formData.firstName.trim() || !formData.lastName.trim()) {
            setError('First and Last name cannot be empty.');
            return;
        }

        const pwdError = validatePassword(formData.password);
        if (pwdError) { setError(pwdError); return; }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match!');
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8081/api/v1/auth/signup', formData);
            if (res.data === 'OTP_SENT') {
                setShowOtpField(true);
                setSuccess('OTP sent to your email! Please verify.');
            }
        } catch (err) {
            // Email already registered — show message then redirect to login
            if (err.response?.status === 409 && err.response?.data === 'EMAIL_ALREADY_EXISTS') {
                setError('This email is already registered! Redirecting you to login...');
                setTimeout(() => navigate('/login'), 2500);
            } else {
                setError(extractError(err));
            }
        } finally {
            setLoading(false);
        }
    };

    // ─── Step 2: Verify OTP ────────────────────────────────────────────────────
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!otp.trim() || otp.trim().length !== 6) {
            setError('Please enter the 6-digit OTP sent to your email.');
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8081/api/v1/auth/verify-otp', {
                email: formData.email,
                otp: otp.trim()
            });

            if (res.data === 'ACCOUNT_CREATED_SUCCESSFULLY') {
                setSuccess('Account created successfully! Redirecting to login...');
                setTimeout(() => navigate('/login'), 2000);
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
                    <h1>{showOtpField ? 'Verify Your Email' : 'Create your account to get started'}</h1>
                </div>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                {!showOtpField ? (
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="firstName">First Name</label>
                                <input
                                    type="text"
                                    id="firstName"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    placeholder="John"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="lastName">Last Name</label>
                                <input
                                    type="text"
                                    id="lastName"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    placeholder="Doe"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@banasthali.in or @gmail.com"
                                required
                            />
                            <p className="password-hint">Only @banasthali.in or @gmail.com emails allowed</p>
                        </div>

                        <div className="form-group">
                            <label htmlFor="role">Role</label>
                            <select id="role" name="role" value={formData.role} onChange={handleChange} required>
                                <option value="STUDENT">Student</option>
                                <option value="FACULTY">Faculty / Club Official</option>
                                <option value="OFFICE">Office</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="input-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Min 8 chars, 1 uppercase, 1 special"
                                    required
                                />
                                <button
                                    type="button"
                                    className="eye-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ fontSize: '0.7rem', fontWeight: 'bold' }}
                                >
                                    {showPassword ? 'HIDE' : 'SHOW'}
                                </button>
                            </div>
                            <p className="password-hint">Min 8 characters, 1 uppercase, 1 special character</p>
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Re-enter password"
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? 'Processing...' : 'Get Verification Code'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp}>
                        <div className="form-group">
                            <label htmlFor="otp">Enter 6-Digit OTP</label>
                            <input
                                type="text"
                                id="otp"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="000000"
                                maxLength={6}
                                required
                            />
                            <p className="password-hint">Check your email for the code</p>
                        </div>

                        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify & Create Account'}
                        </button>

                        <button
                            type="button"
                            className="btn-link"
                            onClick={() => setShowOtpField(false)}
                            style={{ marginTop: '15px', width: '100%', background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}
                        >
                            Back to Signup Details
                        </button>
                    </form>
                )}

                <div className="divider"><span>or</span></div>

                <div className="links">
                    <p>Already have an account? <Link to="/login">Sign In</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
