package com.lms.openlms.controller;

import com.lms.openlms.dto.ModuleDto;
import com.lms.openlms.security.AuthUser;
import com.lms.openlms.service.ModuleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ModuleController {

    private final ModuleService moduleService;

    public ModuleController(ModuleService moduleService) {
        this.moduleService = moduleService;
    }

    @PostMapping("/api/v1/courses/{courseId}/modules")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<ModuleDto.ModuleResponse> createModule(
            @PathVariable Long courseId,
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody ModuleDto.CreateModuleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(moduleService.createModule(courseId, user.userId(), request));
    }

    @GetMapping("/api/v1/courses/{courseId}/modules")
    public ResponseEntity<List<ModuleDto.ModuleResponse>> listModules(
            @PathVariable Long courseId,
            @AuthenticationPrincipal AuthUser user) {
        return ResponseEntity.ok(moduleService.listModules(courseId, user));
    }

    @DeleteMapping("/api/v1/modules/{moduleId}")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<Void> deleteModule(
            @PathVariable Long moduleId,
            @AuthenticationPrincipal AuthUser user) {
        moduleService.deleteModule(moduleId, user.userId());
        return ResponseEntity.noContent().build();
    }
}
