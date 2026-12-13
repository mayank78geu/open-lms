package com.lms.openlms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ModuleDto {

    public static class CreateModuleRequest {
        @NotBlank(message = "Module title is required")
        @Size(max = 150, message = "Title must not exceed 150 characters")
        private String title;

        @Size(max = 500, message = "Description must not exceed 500 characters")
        private String description;

        @Size(max = 255, message = "File name must not exceed 255 characters")
        private String fileName;

        @NotBlank(message = "Markdown content is required")
        private String markdownContent;

        private Integer orderIndex;

        private LocalDate startDate;

        public CreateModuleRequest() {}

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getFileName() {
            return fileName;
        }

        public void setFileName(String fileName) {
            this.fileName = fileName;
        }

        public String getMarkdownContent() {
            return markdownContent;
        }

        public void setMarkdownContent(String markdownContent) {
            this.markdownContent = markdownContent;
        }

        public Integer getOrderIndex() {
            return orderIndex;
        }

        public void setOrderIndex(Integer orderIndex) {
            this.orderIndex = orderIndex;
        }

        public LocalDate getStartDate() {
            return startDate;
        }

        public void setStartDate(LocalDate startDate) {
            this.startDate = startDate;
        }
    }

    public static class ModuleResponse {
        private Long moduleId;
        private Long courseId;
        private String title;
        private String description;
        private String fileName;
        private String markdownContent;
        private Integer orderIndex;
        private LocalDate startDate;
        private Long uploadedById;
        private String uploadedByName;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public ModuleResponse() {}

        public ModuleResponse(Long moduleId,
                              Long courseId,
                              String title,
                              String description,
                              String fileName,
                              String markdownContent,
                              Integer orderIndex,
                              LocalDate startDate,
                              Long uploadedById,
                              String uploadedByName,
                              LocalDateTime createdAt,
                              LocalDateTime updatedAt) {
            this.moduleId = moduleId;
            this.courseId = courseId;
            this.title = title;
            this.description = description;
            this.fileName = fileName;
            this.markdownContent = markdownContent;
            this.orderIndex = orderIndex;
            this.uploadedById = uploadedById;
            this.uploadedByName = uploadedByName;
            this.createdAt = createdAt;
            this.updatedAt = updatedAt;
        }

        public Long getModuleId() {
            return moduleId;
        }

        public Long getCourseId() {
            return courseId;
        }

        public String getTitle() {
            return title;
        }

        public String getDescription() {
            return description;
        }

        public String getFileName() {
            return fileName;
        }

        public String getMarkdownContent() {
            return markdownContent;
        }

        public Integer getOrderIndex() {
            return orderIndex;
        }

        public LocalDate getStartDate() {
            return startDate;
        }

        public Long getUploadedById() {
            return uploadedById;
        }

        public String getUploadedByName() {
            return uploadedByName;
        }

        public LocalDateTime getCreatedAt() {
            return createdAt;
        }

        public LocalDateTime getUpdatedAt() {
            return updatedAt;
        }
    }
}
