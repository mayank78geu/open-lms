package com.lms.openlms.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        public LoginRequest() {}

        public LoginRequest(String email, String password) {
            this.email = email;
            this.password = password;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    public static class RegisterRequest {
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 150, message = "Email must not exceed 150 characters")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 72, message = "Password must be between 6 and 72 characters")
        private String password;

        private String roleName;

        public RegisterRequest() {}

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getRoleName() {
            return roleName;
        }

        public void setRoleName(String roleName) {
            this.roleName = roleName;
        }
    }

    public static class GoogleLoginRequest {
        private String credential;
        private String accessToken;
        private String roleName;

        public GoogleLoginRequest() {}

        public GoogleLoginRequest(String credential, String accessToken, String roleName) {
            this.credential = credential;
            this.accessToken = accessToken;
            this.roleName = roleName;
        }

        public String getCredential() {
            return credential;
        }

        public void setCredential(String credential) {
            this.credential = credential;
        }

        public String getAccessToken() {
            return accessToken;
        }

        public void setAccessToken(String accessToken) {
            this.accessToken = accessToken;
        }

        public String getRoleName() {
            return roleName;
        }

        public void setRoleName(String roleName) {
            this.roleName = roleName;
        }
    }

    public static class ChangePasswordRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;

        @NotBlank(message = "New password is required")
        @Size(min = 6, max = 72, message = "New password must be between 6 and 72 characters")
        private String newPassword;

        public ChangePasswordRequest() {}

        public String getCurrentPassword() {
            return currentPassword;
        }

        public void setCurrentPassword(String currentPassword) {
            this.currentPassword = currentPassword;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class AuthResponse {
        private Long userId;
        private String name;
        private String email;
        private String role;
        private Long roleId;
        private String token;
        private Boolean isActive;
        private Boolean requirePasswordChange;

        public AuthResponse() {}

        public AuthResponse(Long userId, String name, String email, String role, Long roleId, String token, Boolean isActive) {
            this(userId, name, email, role, roleId, token, isActive, false);
        }

        public AuthResponse(Long userId, String name, String email, String role, Long roleId, String token, Boolean isActive, Boolean requirePasswordChange) {
            this.userId = userId;
            this.name = name;
            this.email = email;
            this.role = role;
            this.roleId = roleId;
            this.token = token;
            this.isActive = isActive;
            this.requirePasswordChange = requirePasswordChange;
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public Long getId() {
            return userId;
        }

        public void setId(Long id) {
            this.userId = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public Long getRoleId() {
            return roleId;
        }

        public void setRoleId(Long roleId) {
            this.roleId = roleId;
        }

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }

        public Boolean getIsActive() {
            return isActive;
        }

        public void setIsActive(Boolean isActive) {
            this.isActive = isActive;
        }

        public Boolean getRequirePasswordChange() {
            return requirePasswordChange;
        }

        public void setRequirePasswordChange(Boolean requirePasswordChange) {
            this.requirePasswordChange = requirePasswordChange;
        }
    }

    public static class UserResponse {
        private Long userId;
        private String name;
        private String email;
        private String role;
        private Long roleId;
        private Boolean isActive;
        private Boolean requirePasswordChange;

        public UserResponse() {}

        public UserResponse(Long userId, String name, String email, String role, Long roleId, Boolean isActive) {
            this(userId, name, email, role, roleId, isActive, false);
        }

        public UserResponse(Long userId, String name, String email, String role, Long roleId, Boolean isActive, Boolean requirePasswordChange) {
            this.userId = userId;
            this.name = name;
            this.email = email;
            this.role = role;
            this.roleId = roleId;
            this.isActive = isActive;
            this.requirePasswordChange = requirePasswordChange;
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public Long getId() {
            return userId;
        }

        public void setId(Long id) {
            this.userId = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public Long getRoleId() {
            return roleId;
        }

        public void setRoleId(Long roleId) {
            this.roleId = roleId;
        }

        public Boolean getIsActive() {
            return isActive;
        }

        public void setIsActive(Boolean isActive) {
            this.isActive = isActive;
        }

        public Boolean getRequirePasswordChange() {
            return requirePasswordChange;
        }

        public void setRequirePasswordChange(Boolean requirePasswordChange) {
            this.requirePasswordChange = requirePasswordChange;
        }
    }
}
