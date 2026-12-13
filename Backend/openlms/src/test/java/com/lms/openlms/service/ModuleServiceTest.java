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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ModuleServiceTest {

    @Mock
    private CourseModuleRepository moduleRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CourseAccessService courseAccessService;

    @InjectMocks
    private ModuleService moduleService;

    private Course course;
    private User professor;

    @BeforeEach
    void setUp() {
        professor = new User();
        professor.setUserId(10L);
        professor.setName("Dr. Ada Lovelace");

        course = new Course();
        course.setCourseId(1L);
        course.setCourseName("Algorithms");
        course.setProfessor(professor);
    }

    @Test
    void createModule_validRequest_savesAndReturnsResponse() {
        when(courseAccessService.requireOwner(1L, 10L)).thenReturn(course);
        when(userRepository.findById(10L)).thenReturn(Optional.of(professor));
        when(moduleRepository.save(any(CourseModule.class))).thenAnswer(invocation -> {
            CourseModule m = invocation.getArgument(0);
            m.setModuleId(99L);
            return m;
        });

        ModuleDto.CreateModuleRequest req = new ModuleDto.CreateModuleRequest();
        req.setTitle("  Week 1: Asymptotic Analysis  ");
        req.setDescription("  Big-O notation  ");
        req.setFileName("week1.md");
        req.setMarkdownContent("# Week 1\n\nIntro to **Big-O**.");
        req.setOrderIndex(1);

        ModuleDto.ModuleResponse res = moduleService.createModule(1L, 10L, req);

        assertEquals(99L, res.getModuleId());
        assertEquals(1L, res.getCourseId());
        assertEquals("Week 1: Asymptotic Analysis", res.getTitle());
        assertEquals("Big-O notation", res.getDescription());
        assertEquals("week1.md", res.getFileName());
        assertEquals("# Week 1\n\nIntro to **Big-O**.", res.getMarkdownContent());
        assertEquals(1, res.getOrderIndex());
        assertEquals("Dr. Ada Lovelace", res.getUploadedByName());
    }

    @Test
    void createModule_blankMarkdown_throwsBadRequest() {
        when(courseAccessService.requireOwner(1L, 10L)).thenReturn(course);
        when(userRepository.findById(10L)).thenReturn(Optional.of(professor));

        ModuleDto.CreateModuleRequest req = new ModuleDto.CreateModuleRequest();
        req.setTitle("Week 1");
        req.setMarkdownContent("   ");

        assertThrows(BadRequestException.class, () -> moduleService.createModule(1L, 10L, req));
        verify(moduleRepository, never()).save(any());
    }

    @Test
    void listModules_memberOrOwner_returnsOrderedList() {
        AuthUser student = new AuthUser(20L, "student@test.com", "STUDENT");
        CourseModule m = new CourseModule();
        m.setModuleId(5L);
        m.setCourse(course);
        m.setTitle("Module 1");
        m.setMarkdownContent("# Hello");
        m.setOrderIndex(1);
        m.setUploadedBy(professor);
        m.setCreatedAt(LocalDateTime.now());
        m.setUpdatedAt(LocalDateTime.now());

        when(courseAccessService.requireMemberOrOwner(1L, student)).thenReturn(course);
        when(moduleRepository.findByCourseCourseIdOrderByOrderIndexAscCreatedAtAsc(1L))
                .thenReturn(List.of(m));

        List<ModuleDto.ModuleResponse> result = moduleService.listModules(1L, student);

        assertEquals(1, result.size());
        assertEquals("Module 1", result.get(0).getTitle());
        assertEquals("# Hello", result.get(0).getMarkdownContent());
    }

    @Test
    void listModules_futureStartDate_hiddenFromStudentVisibleToFaculty() {
        AuthUser student = new AuthUser(20L, "student@test.com", "STUDENT");
        AuthUser faculty = new AuthUser(10L, "prof@test.com", "FACULTY");

        CourseModule visibleMod = new CourseModule();
        visibleMod.setModuleId(1L);
        visibleMod.setCourse(course);
        visibleMod.setTitle("Visible Today");
        visibleMod.setMarkdownContent("# Now");
        visibleMod.setStartDate(LocalDate.now());
        visibleMod.setUploadedBy(professor);

        CourseModule futureMod = new CourseModule();
        futureMod.setModuleId(2L);
        futureMod.setCourse(course);
        futureMod.setTitle("Scheduled Future");
        futureMod.setMarkdownContent("# Later");
        futureMod.setStartDate(LocalDate.now().plusDays(3));
        futureMod.setUploadedBy(professor);

        when(courseAccessService.requireMemberOrOwner(1L, student)).thenReturn(course);
        when(courseAccessService.requireMemberOrOwner(1L, faculty)).thenReturn(course);
        when(moduleRepository.findByCourseCourseIdOrderByOrderIndexAscCreatedAtAsc(1L))
                .thenReturn(List.of(visibleMod, futureMod));

        List<ModuleDto.ModuleResponse> studentList = moduleService.listModules(1L, student);
        assertEquals(1, studentList.size());
        assertEquals("Visible Today", studentList.get(0).getTitle());

        List<ModuleDto.ModuleResponse> facultyList = moduleService.listModules(1L, faculty);
        assertEquals(2, facultyList.size());
    }

    @Test
    void deleteModule_notFound_throwsResourceNotFound() {
        when(moduleRepository.findById(404L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> moduleService.deleteModule(404L, 10L));
    }

    @Test
    void deleteModule_owner_deletesModule() {
        CourseModule m = new CourseModule();
        m.setModuleId(5L);
        m.setCourse(course);

        when(moduleRepository.findById(5L)).thenReturn(Optional.of(m));
        when(courseAccessService.requireOwner(1L, 10L)).thenReturn(course);

        moduleService.deleteModule(5L, 10L);

        verify(moduleRepository).delete(m);
    }
}
