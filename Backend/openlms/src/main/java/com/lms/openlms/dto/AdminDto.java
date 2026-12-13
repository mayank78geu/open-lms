package com.lms.openlms.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public class AdminDto {

    public static class AdminUserResponse {
        private Long userId;
        private String name;
        private String email;
        private String role;
        private Boolean isActive;
        private Boolean requirePasswordChange;

        public AdminUserResponse() {}

        public AdminUserResponse(Long userId, String name, String email, String role,
                                 Boolean isActive, Boolean requirePasswordChange) {
            this.userId = userId;
            this.name = name;
            this.email = email;
            this.role = role;
            this.isActive = isActive;
            this.requirePasswordChange = requirePasswordChange;
        }

        public Long getUserId() { return userId; }
        public String getName() { return name; }
        public String getEmail() { return email; }
        public String getRole() { return role; }
        public Boolean getIsActive() { return isActive; }
        public Boolean getRequirePasswordChange() { return requirePasswordChange; }
    }

    public static class CreateUserRequest {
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

        private Boolean requirePasswordChangeOnFirstLogin = false;

        @NotBlank(message = "User type is required (STUDENT or FACULTY)")
        private String userType;

        public CreateUserRequest() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }

        public Boolean getRequirePasswordChangeOnFirstLogin() { return requirePasswordChangeOnFirstLogin; }
        public void setRequirePasswordChangeOnFirstLogin(Boolean requirePasswordChangeOnFirstLogin) {
            this.requirePasswordChangeOnFirstLogin = requirePasswordChangeOnFirstLogin;
        }

        public String getUserType() { return userType; }
        public void setUserType(String userType) { this.userType = userType; }
    }

    public static class UpdatePasswordRequest {
        @NotBlank(message = "New password is required")
        @Size(min = 6, max = 72, message = "Password must be between 6 and 72 characters")
        private String newPassword;

        private Boolean requirePasswordChangeOnFirstLogin;

        public UpdatePasswordRequest() {}

        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }

        public Boolean getRequirePasswordChangeOnFirstLogin() { return requirePasswordChangeOnFirstLogin; }
        public void setRequirePasswordChangeOnFirstLogin(Boolean requirePasswordChangeOnFirstLogin) {
            this.requirePasswordChangeOnFirstLogin = requirePasswordChangeOnFirstLogin;
        }
    }

    public static class AdminCreateCourseRequest {
        @NotNull(message = "Faculty ID is required")
        private Long facultyId;

        @NotBlank(message = "Course name is required")
        @Size(min = 2, max = 150, message = "Course name must be between 2 and 150 characters")
        private String courseName;

        @Size(max = 2000, message = "Description must not exceed 2000 characters")
        private String description;

        @Size(max = 50, message = "Section must not exceed 50 characters")
        private String section;

        private Boolean autoEnrollmentEnabled = true;

        public AdminCreateCourseRequest() {}

        public Long getFacultyId() { return facultyId; }
        public void setFacultyId(Long facultyId) { this.facultyId = facultyId; }

        public String getCourseName() { return courseName; }
        public void setCourseName(String courseName) { this.courseName = courseName; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getSection() { return section; }
        public void setSection(String section) { this.section = section; }

        public Boolean getAutoEnrollmentEnabled() { return autoEnrollmentEnabled; }
        public void setAutoEnrollmentEnabled(Boolean autoEnrollmentEnabled) { this.autoEnrollmentEnabled = autoEnrollmentEnabled; }
    }

    public static class CsvImportUsersResponse {
        private int createdCount;
        private int skippedCount;
        private int errorCount;
        private List<String> skippedEmails;
        private List<String> errors;

        public CsvImportUsersResponse(int createdCount, int skippedCount, int errorCount,
                                      List<String> skippedEmails, List<String> errors) {
            this.createdCount = createdCount;
            this.skippedCount = skippedCount;
            this.errorCount = errorCount;
            this.skippedEmails = skippedEmails;
            this.errors = errors;
        }

        public int getCreatedCount() { return createdCount; }
        public int getSkippedCount() { return skippedCount; }
        public int getErrorCount() { return errorCount; }
        public List<String> getSkippedEmails() { return skippedEmails; }
        public List<String> getErrors() { return errors; }
    }

    public static class BulkEnrollResponse {
        private Long courseId;
        private String courseName;
        private int enrolledCount;
        private int alreadyEnrolledCount;
        private int notFoundCount;
        private int errorCount;
        private List<String> notFoundEmails;
        private List<String> alreadyEnrolledEmails;
        private List<String> errors;

        public BulkEnrollResponse(Long courseId, String courseName, int enrolledCount, int alreadyEnrolledCount,
                                  int notFoundCount, int errorCount, List<String> notFoundEmails,
                                  List<String> alreadyEnrolledEmails, List<String> errors) {
            this.courseId = courseId;
            this.courseName = courseName;
            this.enrolledCount = enrolledCount;
            this.alreadyEnrolledCount = alreadyEnrolledCount;
            this.notFoundCount = notFoundCount;
            this.errorCount = errorCount;
            this.notFoundEmails = notFoundEmails;
            this.alreadyEnrolledEmails = alreadyEnrolledEmails;
            this.errors = errors;
        }

        public Long getCourseId() { return courseId; }
        public String getCourseName() { return courseName; }
        public int getEnrolledCount() { return enrolledCount; }
        public int getAlreadyEnrolledCount() { return alreadyEnrolledCount; }
        public int getNotFoundCount() { return notFoundCount; }
        public int getErrorCount() { return errorCount; }
        public List<String> getNotFoundEmails() { return notFoundEmails; }
        public List<String> getAlreadyEnrolledEmails() { return alreadyEnrolledEmails; }
        public List<String> getErrors() { return errors; }
    }
}
