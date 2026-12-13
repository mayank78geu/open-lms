package com.lms.openlms.service;

import com.lms.openlms.dto.ModuleDto;
import com.lms.openlms.entity.Course;
import com.lms.openlms.entity.CourseModule;
import com.lms.openlms.entity.User;
import com.lms.openlms.exception.BadRequestException;
import com.lms.openlms.exception.ResourceNotFoundException;
import com.lms.openlms.repository.CourseModuleRepository;
import com.lms.openlms.repository.UserRepository;
import com.lms.openlms.security.AuthUser;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ModuleService {

    private final CourseModuleRepository moduleRepository;
    private final UserRepository userRepository;
    private final CourseAccessService courseAccessService;

    @Autowired(required = false)
    private JdbcTemplate jdbcTemplate;

    public ModuleService(CourseModuleRepository moduleRepository,
                         UserRepository userRepository,
                         CourseAccessService courseAccessService) {
        this.moduleRepository = moduleRepository;
        this.userRepository = userRepository;
        this.courseAccessService = courseAccessService;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void ensureMysqlLongTextColumn() {
        if (jdbcTemplate == null || jdbcTemplate.getDataSource() == null) {
            return;
        }
        try (Connection conn = jdbcTemplate.getDataSource().getConnection()) {
            String product = conn.getMetaData().getDatabaseProductName();
            if (product != null && product.toLowerCase().contains("mysql")) {
                jdbcTemplate.execute("ALTER TABLE course_modules MODIFY COLUMN markdown_content LONGTEXT NOT NULL");
            }
        } catch (Exception ignored) {
            // Safe no-op if table/column already matches or non-MySQL dialect
        }
    }

    public ModuleDto.ModuleResponse createModule(Long courseId, Long professorUserId, ModuleDto.CreateModuleRequest request) {
        Course course = courseAccessService.requireOwner(courseId, professorUserId);
        User professor = userRepository.findById(professorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getMarkdownContent() == null || request.getMarkdownContent().isBlank()) {
            throw new BadRequestException("Markdown content is required");
        }

        LocalDateTime now = LocalDateTime.now();
        CourseModule module = new CourseModule();
        module.setCourse(course);
        module.setTitle(request.getTitle().trim());
        module.setDescription(request.getDescription() != null && !request.getDescription().isBlank()
                ? request.getDescription().trim()
                : null);
        module.setFileName(request.getFileName() != null && !request.getFileName().isBlank()
                ? request.getFileName().trim()
                : null);
        module.setMarkdownContent(request.getMarkdownContent());
        module.setOrderIndex(request.getOrderIndex() != null ? request.getOrderIndex() : 0);
        module.setStartDate(request.getStartDate());
        module.setUploadedBy(professor);
        module.setCreatedAt(now);
        module.setUpdatedAt(now);

        CourseModule saved = moduleRepository.save(module);
        return toModuleResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ModuleDto.ModuleResponse> listModules(Long courseId, AuthUser user) {
        courseAccessService.requireMemberOrOwner(courseId, user);
        boolean isFaculty = "FACULTY".equalsIgnoreCase(user.role()) || "PROFESSOR".equalsIgnoreCase(user.role());
        LocalDate today = LocalDate.now();
        return moduleRepository.findByCourseCourseIdOrderByOrderIndexAscCreatedAtAsc(courseId)
                .stream()
                .filter(m -> isFaculty || m.getStartDate() == null || !m.getStartDate().isAfter(today))
                .map(this::toModuleResponse)
                .toList();
    }

    public void deleteModule(Long moduleId, Long professorUserId) {
        CourseModule module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));

        courseAccessService.requireOwner(module.getCourse().getCourseId(), professorUserId);
        moduleRepository.delete(module);
    }

    private ModuleDto.ModuleResponse toModuleResponse(CourseModule module) {
        User uploader = module.getUploadedBy();
        return new ModuleDto.ModuleResponse(
                module.getModuleId(),
                module.getCourse().getCourseId(),
                module.getTitle(),
                module.getDescription(),
                module.getFileName(),
                module.getMarkdownContent(),
                module.getOrderIndex(),
                module.getStartDate(),
                uploader != null ? uploader.getUserId() : null,
                uploader != null ? uploader.getName() : null,
                module.getCreatedAt(),
                module.getUpdatedAt()
        );
    }
}
