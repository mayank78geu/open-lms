package com.lms.openlms.service;

import com.lms.openlms.dto.CourseDto;
import com.lms.openlms.entity.Course;
import com.lms.openlms.exception.ForbiddenException;
import com.lms.openlms.repository.CourseRepository;
import com.lms.openlms.repository.EnrollmentRepository;
import com.lms.openlms.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;
    @Mock
    private EnrollmentRepository enrollmentRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CourseAccessService courseAccessService;

    @InjectMocks
    private CourseService courseService;

    @Test
    void joinCourse_autoEnrollmentDisabled_throwsForbiddenWithExactMessage() {
        Course course = new Course();
        course.setCourseId(2L);
        course.setCourseCode("ABC123");
        course.setAutoEnrollmentEnabled(false);

        when(courseRepository.findByCourseCodeIgnoreCase("ABC123")).thenReturn(Optional.of(course));

        CourseDto.JoinCourseRequest req = new CourseDto.JoinCourseRequest("ABC123");

        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> courseService.joinCourse(99L, req)
        );
        assertEquals("Auto-enrollment feature is disabled for this course", ex.getMessage());
        verify(enrollmentRepository, never()).save(any());
    }
}
