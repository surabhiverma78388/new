import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './Auth.css';

// ─── Same validation rules as Signup ──────────────────────────────────────────
const validatePassword = (pwd) => {
    if (!pwd || pwd.length < 8) return 'Password must be at least 8 characters long.';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain at least 1 uppercase letter.';
    if (!/[^A-Za-z0-9]/.test(pwd)) return 'Password must contain at least 1 special character.';
    return null;
};

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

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

    const handleReset = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // — Frontend validations —
        const pwdError = validatePassword(newPassword);
        if (pwdError) { setError(pwdError); return; }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match!');
            return;
        }

        if (!token) {
            setError('Invalid or missing reset token. Please request a new reset link.');
            return;
        }

        setLoading(true);
        try {
            await axios.post('http://localhost:8081/api/auth/reset-password', {
                token,
                newPassword
            });
            setSuccess('Password updated successfully! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            const data = err.response?.data;
            if (typeof data === 'string') setError(data);
            else setError('Reset failed. The link may have expired. Please request a new one.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="logo">
                    <h1>Create New Password</h1>
                </div>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <form onSubmit={handleReset}>
                    <div className="form-group">
                        <label htmlFor="newPassword">New Password</label>
                        <div className="input-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="newPassword"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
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
                        <label htmlFor="confirmPassword">Confirm New Password</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Updating...' : 'Update Password'}
                    </button>
                </form>

                <div className="divider"><span>or</span></div>
                <div className="links">
                    <p>Remember your password? <Link to="/login">Sign In</Link></p>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;