package com.lms.openlms.service;

import com.lms.openlms.dto.AdminDto;
import com.lms.openlms.entity.Course;
import com.lms.openlms.entity.Enrollment;
import com.lms.openlms.entity.Role;
import com.lms.openlms.entity.User;
import com.lms.openlms.exception.BadRequestException;
import com.lms.openlms.repository.CourseRepository;
import com.lms.openlms.repository.EnrollmentRepository;
import com.lms.openlms.repository.RoleRepository;
import com.lms.openlms.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private CourseRepository courseRepository;
    @Mock
    private EnrollmentRepository enrollmentRepository;
    @Mock
    private CourseService courseService;
    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AdminService adminService;

    private Role studentRole;

    @BeforeEach
    void setUp() {
        studentRole = new Role();
        studentRole.setRoleId(1L);
        studentRole.setRoleName("STUDENT");
    }

    @Test
    void createUser_validStudent_setsRequirePasswordChange() {
        when(userRepository.findByEmail("alice@test.com")).thenReturn(Optional.empty());
        when(roleRepository.findByRoleNameIgnoreCase("STUDENT")).thenReturn(Optional.of(studentRole));
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(42L);
            return u;
        });

        AdminDto.CreateUserRequest req = new AdminDto.CreateUserRequest();
        req.setName("Alice");
        req.setEmail("alice@test.com");
        req.setPassword("secret123");
        req.setRequirePasswordChangeOnFirstLogin(true);
        req.setUserType("STUDENT");

        AdminDto.AdminUserResponse res = adminService.createUser(req);

        assertEquals(42L, res.getUserId());
        assertEquals("STUDENT", res.getRole());
        assertTrue(res.getRequirePasswordChange());
    }

    @Test
    void importUsersCsv_invalidHeader_throwsBadRequest() {
        String csv = "wrong,header\nAlice,alice@test.com\n";
        MockMultipartFile file = new MockMultipartFile(
                "file", "users.csv", "text/csv", csv.getBytes(StandardCharsets.UTF_8)
        );
        assertThrows(BadRequestException.class, () -> adminService.importUsersCsv(file));
    }

    @Test
    void bulkEnrollStudents_enrollsExistingAndReportsMissing() {
        Course course = new Course();
        course.setCourseId(5L);
        course.setCourseName("Algorithms");

        User existing = new User();
        existing.setUserId(10L);
        existing.setEmail("bob@test.com");
        existing.setRole(studentRole);

        when(courseRepository.findById(5L)).thenReturn(Optional.of(course));
        when(userRepository.findByEmail("bob@test.com")).thenReturn(Optional.of(existing));
        when(userRepository.findByEmail("missing@test.com")).thenReturn(Optional.empty());
        when(enrollmentRepository.existsByCourseCourseIdAndStudentUserId(5L, 10L)).thenReturn(false);

        String csv = "name,email\nBob,bob@test.com\nMissing,missing@test.com\n";
        MockMultipartFile file = new MockMultipartFile(
                "file", "enroll.csv", "text/csv", csv.getBytes(StandardCharsets.UTF_8)
        );

        AdminDto.BulkEnrollResponse res = adminService.bulkEnrollStudents(5L, file);

        assertEquals(1, res.getEnrolledCount());
        assertEquals(1, res.getNotFoundCount());
        assertEquals("missing@test.com", res.getNotFoundEmails().get(0));
        verify(enrollmentRepository, times(1)).save(any(Enrollment.class));
    }
}
