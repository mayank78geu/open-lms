package com.lms.openlms.repository;

import com.lms.openlms.entity.CourseModule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseModuleRepository extends JpaRepository<CourseModule, Long> {
    List<CourseModule> findByCourseCourseIdOrderByOrderIndexAscCreatedAtAsc(Long courseId);
}
