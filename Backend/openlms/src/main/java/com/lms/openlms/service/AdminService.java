package com.lms.openlms.service;

import com.lms.openlms.dto.AdminDto;
import com.lms.openlms.dto.CourseDto;
import com.lms.openlms.entity.Course;
import com.lms.openlms.entity.Enrollment;
import com.lms.openlms.entity.Role;
import com.lms.openlms.entity.User;
import com.lms.openlms.exception.BadRequestException;
import com.lms.openlms.exception.ConflictException;
import com.lms.openlms.exception.ResourceNotFoundException;
import com.lms.openlms.repository.CourseRepository;
import com.lms.openlms.repository.EnrollmentRepository;
import com.lms.openlms.repository.RoleRepository;
import com.lms.openlms.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class AdminService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseService courseService;
    private final PasswordEncoder passwordEncoder;

    public AdminService(UserRepository userRepository,
                        RoleRepository roleRepository,
                        CourseRepository courseRepository,
                        EnrollmentRepository enrollmentRepository,
                        CourseService courseService,
                        PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.courseService = courseService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<AdminDto.AdminUserResponse> listUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "userId"))
                .stream()
                .map(this::toAdminUserResponse)
                .toList();
    }

    public AdminDto.AdminUserResponse createUser(AdminDto.CreateUserRequest request) {
        String name = request.getName() != null ? request.getName().trim() : "";
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase(Locale.ROOT) : "";
        String normalizedRole = normalizeUserType(request.getUserType());

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ConflictException("Email already registered: " + email);
        }

        Role role = roleRepository.findByRoleNameIgnoreCase(normalizedRole)
                .orElseThrow(() -> new BadRequestException("Role not configured: " + normalizedRole));

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setIsActive(true);
        user.setRequirePasswordChange(Boolean.TRUE.equals(request.getRequirePasswordChangeOnFirstLogin()));

        User saved = userRepository.save(user);
        return toAdminUserResponse(saved);
    }

    public AdminDto.CsvImportUsersResponse importUsersCsv(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("CSV file is required");
        }

        List<String> lines = readLines(file);
        if (lines.isEmpty()) {
            throw new BadRequestException("CSV file is empty");
        }

        String header = stripBom(lines.get(0)).trim();
        String[] headerCols = parseCsvLine(header);
        if (headerCols.length != 5
                || !"name".equalsIgnoreCase(headerCols[0].trim())
                || !"email".equalsIgnoreCase(headerCols[1].trim())
                || !"password".equalsIgnoreCase(headerCols[2].trim())
                || !"requirePasswordChangeOnFirstLogin".equalsIgnoreCase(headerCols[3].trim())
                || !"userType".equalsIgnoreCase(headerCols[4].trim())) {
            throw new BadRequestException(
                    "Invalid CSV template. Expected header: name,email,password,requirePasswordChangeOnFirstLogin,userType"
            );
        }

        int createdCount = 0;
        List<String> skippedEmails = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        for (int i = 1; i < lines.size(); i++) {
            String raw = lines.get(i).trim();
            if (raw.isEmpty()) continue;

            int rowNum = i + 1;
            String[] cols = parseCsvLine(raw);
            if (cols.length != 5) {
                errors.add("Row " + rowNum + ": expected 5 columns, found " + cols.length);
                continue;
            }

            String name = cols[0].trim();
            String email = cols[1].trim().toLowerCase(Locale.ROOT);
            String password = cols[2].trim();
            String reqChangeStr = cols[3].trim().toLowerCase(Locale.ROOT);
            String userTypeRaw = cols[4].trim();

            if (name.length() < 2 || name.length() > 100) {
                errors.add("Row " + rowNum + ": invalid name");
                continue;
            }
            if (email.isEmpty() || !email.contains("@")) {
                errors.add("Row " + rowNum + ": invalid email (" + email + ")");
                continue;
            }
            if (password.length() < 6 || password.length() > 72) {
                errors.add("Row " + rowNum + ": password must be 6-72 characters");
                continue;
            }
            if (!"true".equals(reqChangeStr) && !"false".equals(reqChangeStr)) {
                errors.add("Row " + rowNum + ": requirePasswordChangeOnFirstLogin must be true or false");
                continue;
            }

            String normalizedRole;
            try {
                normalizedRole = normalizeUserType(userTypeRaw);
            } catch (BadRequestException ex) {
                errors.add("Row " + rowNum + ": " + ex.getMessage());
                continue;
            }

            if (userRepository.findByEmail(email).isPresent()) {
                skippedEmails.add(email);
                continue;
            }

            Role role = roleRepository.findByRoleNameIgnoreCase(normalizedRole)
                    .orElseThrow(() -> new BadRequestException("Role not configured: " + normalizedRole));

            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPasswordHash(passwordEncoder.encode(password));
            user.setRole(role);
            user.setIsActive(true);
            user.setRequirePasswordChange("true".equals(reqChangeStr));
            userRepository.save(user);
            createdCount++;
        }

        return new AdminDto.CsvImportUsersResponse(
                createdCount,
                skippedEmails.size(),
                errors.size(),
                skippedEmails,
                errors
        );
    }

    public AdminDto.AdminUserResponse updateUserPassword(Long userId, AdminDto.UpdatePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        if (request.getRequirePasswordChangeOnFirstLogin() != null) {
            user.setRequirePasswordChange(request.getRequirePasswordChangeOnFirstLogin());
        }
        User saved = userRepository.save(user);
        return toAdminUserResponse(saved);
    }

    public void deleteUser(Long userId, Long currentAdminId) {
        if (userId.equals(currentAdminId)) {
            throw new BadRequestException("You cannot remove your own admin account");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        try {
            userRepository.delete(user);
            userRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException(
                    "Cannot remove user because they have associated courses, submissions, or messages"
            );
        }
    }

    @Transactional(readOnly = true)
    public List<CourseDto.CourseResponse> listAllCourses() {
        return courseRepository.findAll(Sort.by(Sort.Direction.ASC, "courseId"))
                .stream()
                .map(c -> new CourseDto.CourseResponse(
                        c.getCourseId(),
                        c.getCourseName(),
                        c.getCourseCode(),
                        c.getDescription(),
                        c.getSection(),
                        c.getProfessor() != null ? c.getProfessor().getUserId() : null,
                        c.getProfessor() != null ? c.getProfessor().getName() : null,
                        enrollmentRepository.countByCourseCourseId(c.getCourseId()),
                        !Boolean.FALSE.equals(c.getAutoEnrollmentEnabled())
                ))
                .toList();
    }

    public CourseDto.CourseResponse createCourseForFaculty(AdminDto.AdminCreateCourseRequest request) {
        User faculty = userRepository.findById(request.getFacultyId())
                .orElseThrow(() -> new ResourceNotFoundException("Faculty user not found"));

        String roleName = faculty.getRole() != null ? faculty.getRole().getRoleName() : "";
        if (!"FACULTY".equalsIgnoreCase(roleName) && !"PROFESSOR".equalsIgnoreCase(roleName)) {
            throw new BadRequestException("Selected user is not a faculty member");
        }

        CourseDto.CreateCourseRequest createReq = new CourseDto.CreateCourseRequest(
                request.getCourseName(),
                request.getDescription(),
                request.getSection()
        );
        CourseDto.CourseResponse created = courseService.createCourse(faculty.getUserId(), createReq);

        if (Boolean.FALSE.equals(request.getAutoEnrollmentEnabled())) {
            CourseDto.CourseSettingsRequest settingsReq = new CourseDto.CourseSettingsRequest();
            settingsReq.setAutoEnrollmentEnabled(false);
            created = courseService.updateCourseSettings(created.getCourseId(), faculty.getUserId(), settingsReq);
        }

        return created;
    }

    public AdminDto.BulkEnrollResponse bulkEnrollStudents(Long courseId, MultipartFile file) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("CSV file is required");
        }

        List<String> lines = readLines(file);
        if (lines.isEmpty()) {
            throw new BadRequestException("CSV file is empty");
        }

        String header = stripBom(lines.get(0)).trim();
        String[] headerCols = parseCsvLine(header);
        if (headerCols.length != 2
                || !"name".equalsIgnoreCase(headerCols[0].trim())
                || !"email".equalsIgnoreCase(headerCols[1].trim())) {
            throw new BadRequestException("Invalid CSV template. Expected header: name,email");
        }

        int enrolledCount = 0;
        List<String> notFoundEmails = new ArrayList<>();
        List<String> alreadyEnrolledEmails = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        for (int i = 1; i < lines.size(); i++) {
            String raw = lines.get(i).trim();
            if (raw.isEmpty()) continue;

            int rowNum = i + 1;
            String[] cols = parseCsvLine(raw);
            if (cols.length != 2) {
                errors.add("Row " + rowNum + ": expected 2 columns (name,email), found " + cols.length);
                continue;
            }

            String email = cols[1].trim().toLowerCase(Locale.ROOT);
            if (email.isEmpty() || !email.contains("@")) {
                errors.add("Row " + rowNum + ": invalid email (" + email + ")");
                continue;
            }

            User student = userRepository.findByEmail(email).orElse(null);
            if (student == null) {
                notFoundEmails.add(email);
                continue;
            }

            String roleName = student.getRole() != null ? student.getRole().getRoleName() : "";
            if (!"STUDENT".equalsIgnoreCase(roleName)) {
                errors.add("Row " + rowNum + ": " + email + " is not a STUDENT account");
                continue;
            }

            if (enrollmentRepository.existsByCourseCourseIdAndStudentUserId(courseId, student.getUserId())) {
                alreadyEnrolledEmails.add(email);
                continue;
            }

            enrollmentRepository.save(new Enrollment(course, student));
            enrolledCount++;
        }

        return new AdminDto.BulkEnrollResponse(
                course.getCourseId(),
                course.getCourseName(),
                enrolledCount,
                alreadyEnrolledEmails.size(),
                notFoundEmails.size(),
                errors.size(),
                notFoundEmails,
                alreadyEnrolledEmails,
                errors
        );
    }

    private String normalizeUserType(String userType) {
        if (userType == null) {
            throw new BadRequestException("User type must be STUDENT or FACULTY");
        }
        String upper = userType.trim().toUpperCase(Locale.ROOT);
        if ("FACULTY".equals(upper) || "PROFESSOR".equals(upper) || "TEACHER".equals(upper)) {
            return "FACULTY";
        }
        if ("STUDENT".equals(upper)) {
            return "STUDENT";
        }
        throw new BadRequestException("User type must be STUDENT or FACULTY");
    }

    private AdminDto.AdminUserResponse toAdminUserResponse(User u) {
        String roleName = u.getRole() != null ? u.getRole().getRoleName().toUpperCase(Locale.ROOT) : "STUDENT";
        return new AdminDto.AdminUserResponse(
                u.getUserId(),
                u.getName(),
                u.getEmail(),
                roleName,
                u.getIsActive(),
                Boolean.TRUE.equals(u.getRequirePasswordChange())
        );
    }

    private List<String> readLines(MultipartFile file) {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            List<String> lines = new ArrayList<>();
            String line;
            while ((line = reader.readLine()) != null) {
                lines.add(line);
            }
            return lines;
        } catch (IOException e) {
            throw new BadRequestException("Failed to read CSV file: " + e.getMessage());
        }
    }

    private String stripBom(String value) {
        if (value != null && !value.isEmpty() && value.charAt(0) == '\uFEFF') {
            return value.substring(1);
        }
        return value;
    }

    private String[] parseCsvLine(String line) {
        List<String> tokens = new ArrayList<>();
        StringBuilder sb = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char ch = line.charAt(i);
            if (ch == '"') {
                inQuotes = !inQuotes;
            } else if (ch == ',' && !inQuotes) {
                tokens.add(sb.toString());
                sb.setLength(0);
            } else {
                sb.append(ch);
            }
        }
        tokens.add(sb.toString());
        return tokens.toArray(new String[0]);
    }
}
