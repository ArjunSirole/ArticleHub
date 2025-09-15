// src/components/Profile/Profile.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { User, UpdateUserRequest, BankDetails } from "../../types";
import { AuthUtils } from "../../utils/auth";
import { userAPI } from "../../services/api";
import Navbar from "../Layout/Navbar";
import "./Profile.css";

// Banking utilities for masking sensitive data
const BankingUtils = {
  // Mask account number - show only last 4 digits
  maskAccountNumber: (accountNumber: string): string => {
    if (!accountNumber || accountNumber.length < 4) {
      return accountNumber;
    }
    const lastFour = accountNumber.slice(-4);
    const maskedPart = "*".repeat(Math.max(0, accountNumber.length - 4));
    return maskedPart + lastFour;
  },

  // Mask IFSC code - show only first 4 characters (bank code)
  maskIFSCCode: (ifscCode: string): string => {
    if (!ifscCode || ifscCode.length < 4) {
      return ifscCode;
    }
    const firstFour = ifscCode.slice(0, 4);
    const maskedPart = "*".repeat(Math.max(0, ifscCode.length - 4));
    return firstFour + maskedPart;
  },

  // Mask account holder name - show only first and last initials
  maskAccountHolderName: (name: string): string => {
    if (!name || name.trim().length === 0) {
      return name;
    }

    const words = name.trim().split(" ");
    if (words.length === 1) {
      return words[0].charAt(0) + "*".repeat(Math.max(0, words[0].length - 1));
    }

    const firstInitial = words[0].charAt(0);
    const lastInitial = words[words.length - 1].charAt(0);
    const middleMask =
      words.length > 2 ? " *".repeat(words.length - 2) + " " : " ";

    return `${firstInitial}${middleMask}${lastInitial}`;
  },
};

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState<User | null>(AuthUtils.getUser());
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showBankDetails, setShowBankDetails] = useState(false);

  // Password visibility states (only for password change form)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form data states - Fixed types to handle optional fields
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    phoneNumber: "",
    gender: "Male" as "Male" | "Female",
    role: "User" as "User" | "Admin",
    bio: "",
    profilePicture: "",
    isPublisher: false,
    bankDetails: {
      accountHolderName: "",
      accountNumber: "",
      bankName: "",
      ifscCode: "",
      accountType: "Savings" as "Savings" | "Current",
    },
  });

  // Password change data
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (!AuthUtils.isAuthenticated()) {
      navigate("/login");
      return;
    }

    if (user) {
      // Fixed: Handle optional fields properly
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        phoneNumber: user.phoneNumber,
        gender: user.gender,
        role: user.role,
        bio: user.bio || "", // Handle undefined
        profilePicture: user.profilePicture || "", // Handle undefined
        isPublisher: user.isPublisher || false, // Handle undefined
        bankDetails: user.bankDetails || {
          accountHolderName: "",
          accountNumber: "",
          bankName: "",
          ifscCode: "",
          accountType: "Savings",
        },
      });
    }

    // Check if redirected to add bank details
    if (searchParams.get("addBankDetails") === "true") {
      setIsEditing(true);
      setSuccess("Please add your bank details to start publishing articles.");
    }
  }, [user, navigate, searchParams]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    if (name.startsWith("bank.")) {
      const bankField = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        bankDetails: {
          ...prev.bankDetails!,
          [bankField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear password error when user starts typing
    if (passwordError) setPasswordError("");

    // Validate new password
    if (name === "newPassword" && value.length > 0) {
      const validation = AuthUtils.validatePassword(value);
      if (!validation.isValid) {
        setPasswordError(validation.message);
      }
    }
  };

  const validatePasswordChange = (): boolean => {
    if (!passwordData.currentPassword) {
      setPasswordError("Current password is required");
      return false;
    }

    if (!passwordData.newPassword) {
      setPasswordError("New password is required");
      return false;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match");
      return false;
    }

    const validation = AuthUtils.validatePassword(passwordData.newPassword);
    if (!validation.isValid) {
      setPasswordError(validation.message);
      return false;
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordError("New password must be different from current password");
      return false;
    }

    return true;
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswordChange() || !user?.userId) return;

    setLoading(true);
    setError("");
    setSuccess("");
    setPasswordError("");

    try {
      // First verify current password
      const currentPasswordHashed = AuthUtils.hashPassword(
        passwordData.currentPassword
      );
      const loginResponse = await userAPI.login({
        userName: user.userName,
        hashPassword: currentPasswordHashed,
      });

      if (!loginResponse.data.success) {
        setPasswordError("Current password is incorrect");
        return;
      }

      // Update user with new password
      const hashedNewPassword = AuthUtils.hashPassword(
        passwordData.newPassword
      );
      const updateData: UpdateUserRequest = {
        userId: user.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        phoneNumber: user.phoneNumber,
        gender: user.gender,
        isActive: user.isActive || true,
        role: user.role,
        bio: user.bio,
        profilePicture: user.profilePicture,
        bankDetails: user.bankDetails,
        isPublisher: user.isPublisher,
      };

      const response = await userAPI.updateUser(updateData);
      if (response.data.success) {
        setSuccess("Password changed successfully!");
        setIsChangingPassword(false);
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        // Reset visibility states
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
      } else {
        setError(response.data.message || "Failed to change password");
      }
    } catch (err: any) {
      console.error("Password change error:", err);
      setError("Failed to change password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.userId) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const updateData: UpdateUserRequest = {
        userId: user.userId,
        firstName: formData.firstName,
        lastName: formData.lastName,
        userName: formData.userName,
        phoneNumber: formData.phoneNumber,
        gender: formData.gender,
        isActive: user.isActive || true,
        role: formData.role,
        bio: formData.bio,
        profilePicture: formData.profilePicture,
        bankDetails: formData.bankDetails,
        isPublisher: formData.isPublisher,
      };

      const response = await userAPI.updateUser(updateData);
      if (response.data.success && response.data.data) {
        const updatedUser = response.data.data;
        setUser(updatedUser);
        AuthUtils.setAuthData(AuthUtils.getToken() || "", updatedUser);
        setSuccess("Profile updated successfully!");
        setIsEditing(false);
      } else {
        setError(response.data.message || "Failed to update profile");
      }
    } catch (err: any) {
      console.error("Profile update error:", err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      // Fixed: Handle optional fields properly
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        phoneNumber: user.phoneNumber,
        gender: user.gender,
        role: user.role,
        bio: user.bio || "", // Handle undefined
        profilePicture: user.profilePicture || "", // Handle undefined
        isPublisher: user.isPublisher || false, // Handle undefined
        bankDetails: user.bankDetails || {
          accountHolderName: "",
          accountNumber: "",
          bankName: "",
          ifscCode: "",
          accountType: "Savings",
        },
      });
    }
    setIsEditing(false);
    setIsChangingPassword(false);
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setError("");
    setSuccess("");
    setPasswordError("");
    // Reset visibility states
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // Function to render masked or full bank details
  const renderBankAccountField = (
    value: string,
    maskFunction: (val: string) => string,
    isEditing: boolean
  ) => {
    if (isEditing) {
      return value;
    }
    return showBankDetails ? value : maskFunction(value);
  };

  if (!user) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar
        isAuthenticated={AuthUtils.isAuthenticated()}
        user={user}
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate("/login");
        }}
      />

      <div className="profile-page">
        <div className="profile-container">
          <div className="profile-header">
            <h1>My Profile</h1>
            <p>Manage your account information and preferences</p>
          </div>

          <div className="profile-card">
            {/* Profile Avatar Section */}
            <div className="profile-avatar-section">
              <div className="profile-avatar">
                {formData.profilePicture ? (
                  <img src={formData.profilePicture} alt="Profile" />
                ) : (
                  <div className="avatar-placeholder">
                    {formData.firstName.charAt(0)}
                    {formData.lastName.charAt(0)}
                  </div>
                )}
              </div>

              <div className="profile-basic-info">
                <h2>
                  {formData.firstName} {formData.lastName}
                </h2>
                <div className="profile-role">
                  {formData.role}
                  {formData.isPublisher && " (Publisher)"}
                </div>
                <div className="profile-username">@{formData.userName}</div>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {/* Profile Information Form */}
            {!isChangingPassword && (
              <form onSubmit={handleProfileSubmit} className="profile-form">
                {/* Personal Information */}
                <div className="form-section">
                  <h3>👤 Personal Information</h3>

                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        disabled={!isEditing}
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
                        disabled={!isEditing}
                        className="form-input"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Username</label>
                      <input
                        type="text"
                        name="userName"
                        value={formData.userName}
                        onChange={handleInputChange}
                        disabled={!isEditing}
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
                        disabled={!isEditing}
                        className="form-input"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Gender</label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className="form-input"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Profile Picture URL</label>
                      <input
                        type="url"
                        name="profilePicture"
                        value={formData.profilePicture}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className="form-input"
                        placeholder="Enter profile picture URL"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Bio</label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="form-input"
                      placeholder="Tell us about yourself"
                      rows={4}
                    />
                  </div>
                </div>

                {/* Security Section */}
                <div className="form-section">
                  <h3>🔒 Security</h3>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      value="••••••••••••"
                      disabled
                      className="form-input"
                    />
                    <small>
                      For security reasons, your password cannot be displayed
                    </small>
                    <button
                      type="button"
                      onClick={() => setIsChangingPassword(true)}
                      className="change-password-btn"
                    >
                      🔐 Change Password
                    </button>
                  </div>
                </div>

                {/* Bank Details Section with Masking */}
                <div className="form-section">
                  <h3>💳 Bank Details</h3>
                  <p className="section-description">
                    {user.isPublisher
                      ? "Your bank details for article payments"
                      : "Add bank details to start publishing articles and receive payments"}
                  </p>

                  {/* Toggle to show/hide sensitive data when not editing */}
                  {!isEditing && formData.bankDetails?.accountNumber && (
                    <div className="bank-security-controls">
                      <button
                        type="button"
                        onClick={() => setShowBankDetails(!showBankDetails)}
                        className="toggle-visibility-btn"
                      >
                        {showBankDetails
                          ? "🙈 Hide Sensitive Details"
                          : "👁️ Show Sensitive Details"}
                      </button>
                      <small>
                        Click to {showBankDetails ? "hide" : "show"} account
                        number and IFSC code
                      </small>
                    </div>
                  )}

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="bankAccountHolderName">
                        Account Holder Name
                      </label>
                      <input
                        id="bankAccountHolderName"
                        name="bank.accountHolderName"
                        type="text"
                        className="form-input"
                        value={formData.bankDetails?.accountHolderName || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Enter account holder name"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="bankName">Bank Name</label>
                      <input
                        id="bankName"
                        name="bank.bankName"
                        type="text"
                        className="form-input"
                        value={formData.bankDetails?.bankName || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Enter bank name"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="bankAccountNumber">Account Number</label>
                      <input
                        id="bankAccountNumber"
                        name="bank.accountNumber"
                        type="text"
                        className="form-input"
                        value={renderBankAccountField(
                          formData.bankDetails?.accountNumber || "",
                          BankingUtils.maskAccountNumber,
                          isEditing
                        )}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Enter account number"
                      />
                      {!isEditing &&
                        formData.bankDetails?.accountNumber &&
                        !showBankDetails && (
                          <small className="security-note">
                            🔒 Only last 4 digits shown for security
                          </small>
                        )}
                    </div>
                    <div className="form-group">
                      <label htmlFor="bankIFSCCode">IFSC Code</label>
                      <input
                        id="bankIFSCCode"
                        name="bank.ifscCode"
                        type="text"
                        className="form-input"
                        value={renderBankAccountField(
                          formData.bankDetails?.ifscCode || "",
                          BankingUtils.maskIFSCCode,
                          isEditing
                        )}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Enter IFSC code"
                        style={{ textTransform: "uppercase" }}
                      />
                      {!isEditing &&
                        formData.bankDetails?.ifscCode &&
                        !showBankDetails && (
                          <small className="security-note">
                            🔒 Branch code masked for security
                          </small>
                        )}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="bankAccountType">Account Type</label>
                      <select
                        id="bankAccountType"
                        name="bank.accountType"
                        className="form-input"
                        value={formData.bankDetails?.accountType || "Savings"}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      >
                        <option value="Savings">Savings</option>
                        <option value="Current">Current</option>
                      </select>
                    </div>
                    <div className="form-group">
                      {/* Empty div to maintain grid layout */}
                    </div>
                  </div>
                </div>

                {/* Profile Actions */}
                <div className="profile-actions">
                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="btn-primary"
                    >
                      ✏️ Edit Profile
                    </button>
                  ) : (
                    <div className="edit-actions">
                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary"
                      >
                        {loading ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancel}
                        className="btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* Password Change Form */}
            {isChangingPassword && (
              <form onSubmit={handlePasswordSubmit} className="profile-form">
                <div className="form-section">
                  <h3>🔐 Change Password</h3>

                  {passwordError && (
                    <div className="error-message">{passwordError}</div>
                  )}

                  <div className="form-group">
                    <label>Current Password</label>
                    <div className="password-field">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        className="form-input password-input"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        className="password-toggle"
                        aria-label="Toggle current password visibility"
                      >
                        {showCurrentPassword ? "🙈" : "👁️"}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>New Password</label>
                    <div className="password-field">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="form-input password-input"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="password-toggle"
                        aria-label="Toggle new password visibility"
                      >
                        {showNewPassword ? "🙈" : "👁️"}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <div className="password-field">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="form-input password-input"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="password-toggle"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword ? "🙈" : "👁️"}
                      </button>
                    </div>
                  </div>

                  <div className="password-requirements">
                    <p>Password must contain:</p>
                    <ul>
                      <li>At least 8 characters</li>
                      <li>One uppercase letter</li>
                      <li>One lowercase letter</li>
                      <li>One number</li>
                    </ul>
                  </div>
                </div>

                <div className="profile-actions">
                  <div className="edit-actions">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary"
                    >
                      {loading ? "Changing..." : "Change Password"}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
