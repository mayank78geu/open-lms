package com.lms.openlms.controller;

import com.lms.openlms.dto.AdminDto;
import com.lms.openlms.dto.CourseDto;
import com.lms.openlms.security.AuthUser;
import com.lms.openlms.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminDto.AdminUserResponse>> listUsers() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PostMapping("/users")
    public ResponseEntity<AdminDto.AdminUserResponse> createUser(
            @Valid @RequestBody AdminDto.CreateUserRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createUser(request));
    }

    @PostMapping(value = "/users/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AdminDto.CsvImportUsersResponse> importUsers(
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(adminService.importUsersCsv(file));
    }

    @PatchMapping("/users/{userId}/password")
    public ResponseEntity<AdminDto.AdminUserResponse> updateUserPassword(
            @PathVariable Long userId,
            @Valid @RequestBody AdminDto.UpdatePasswordRequest request) {
        return ResponseEntity.ok(adminService.updateUserPassword(userId, request));
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long userId,
            @AuthenticationPrincipal AuthUser admin) {
        adminService.deleteUser(userId, admin.userId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseDto.CourseResponse>> listCourses() {
        return ResponseEntity.ok(adminService.listAllCourses());
    }

    @PostMapping("/courses")
    public ResponseEntity<CourseDto.CourseResponse> createCourse(
            @Valid @RequestBody AdminDto.AdminCreateCourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCourseForFaculty(request));
    }

    @PostMapping(value = "/courses/{courseId}/enroll/bulk", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AdminDto.BulkEnrollResponse> bulkEnrollStudents(
            @PathVariable Long courseId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(adminService.bulkEnrollStudents(courseId, file));
    }
}
