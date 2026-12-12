
import { useState } from 'react';
import './Login.css';

function Login({ onLoginSuccess, onSwitchToRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            const response = await fetch(
                'http://localhost:5000/api/auth/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || 'Login failed!');
                return;
            }

            localStorage.setItem('connectlyUser', JSON.stringify(data.user));

            if (onLoginSuccess) {
                onLoginSuccess(data.user);
            }

        } catch (error) {
            setMessage('Server connection failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <h1>Connectly</h1>
                <p className="login-subtitle">Welcome back!</p>

                <h2>Login</h2>

                <form onSubmit={handleLogin}>
                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                {message && (
                    <p className="login-message">{message}</p>
                )}

                <p className="register-link">
                    Don't have an account?{' '}
                    <span onClick={onSwitchToRegister}>
                        Sign Up
                    </span>
                </p>

            </div>
        </div>
    );
}

export default Login;
