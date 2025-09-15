// src/components/Auth/SignUp.tsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userAPI } from "../../services/api";
import { SignUpRequest } from "../../types";
import { AuthUtils } from "../../utils/auth";
import Navbar from "../Layout/Navbar";
import "./Auth.css";

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<SignUpRequest>({
    firstName: "",
    lastName: "",
    userName: "",
    hashPassword: "",
    phoneNumber: "",
    gender: "Male",
    role: "User",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
    if (name === "hashPassword" && passwordError) setPasswordError("");
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const password = e.target.value;
    setFormData((prev) => ({ ...prev, hashPassword: password }));
    const validation = AuthUtils.validatePassword(password);
    if (!validation.isValid && password.length > 0) {
      setPasswordError(validation.message);
    } else {
      setPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setConfirmPassword(e.target.value);
  };

  const validateForm = (): boolean => {
    if (formData.hashPassword !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }

    const passwordValidation = AuthUtils.validatePassword(
      formData.hashPassword
    );
    if (!passwordValidation.isValid) {
      setError(passwordValidation.message);
      return false;
    }

    if (!AuthUtils.validatePhoneNumber(formData.phoneNumber)) {
      setError("Please enter a valid phone number");
      return false;
    }

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.userName.trim()
    ) {
      setError("Please fill in all required fields");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const signUpData: SignUpRequest = {
        ...formData,
        hashPassword: AuthUtils.hashPassword(formData.hashPassword),
      };

      const response = await userAPI.signUp(signUpData);
      
      if (response.data.success && response.data.data) {
        const { token, user } = response.data.data;
        AuthUtils.setAuthData(token, user);
        navigate("/dashboard");
      } else {
        setError(response.data.message || "Registration failed");
      }
    } catch (err: any) {
      console.error("Signup error:", err);
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar 
        isAuthenticated={false} 
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate('/login');
        }}
      />
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Create Account</h2>
            <p>Join the Article Hub community</p>
          </div>

          {error && <div className="error-message">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="userName"
                value={formData.userName}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="form-input"
                required
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="form-group">
              <label>Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className="form-input"
                required
              >
                <option value="User">User</option>
              </select>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-icon">
                <input
                  type={showPassword ? "text" : "password"}
                  name="hashPassword"
                  value={formData.hashPassword}
                  onChange={handlePasswordChange}
                  className="form-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="toggle-password"
                  tabIndex={0}
                  role="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {passwordError && (
                <span className="field-error">{passwordError}</span>
              )}
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <div className="input-icon">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  className="form-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="toggle-password"
                  tabIndex={0}
                  role="button"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="auth-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{" "}
              <Link to="/login" className="auth-link">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
