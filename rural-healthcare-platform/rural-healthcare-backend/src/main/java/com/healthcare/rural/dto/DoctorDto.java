package com.healthcare.rural.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

public class DoctorDto {

    // ─── Create / Update Request ─────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DoctorRequest {

        @NotBlank(message = "Doctor name is required")
        private String name;

        @NotBlank(message = "Specialization is required")
        private String specialization;

        @NotBlank(message = "Location is required")
        private String location;

        @NotBlank(message = "Pincode is required")
        @Pattern(regexp = "^[1-9][0-9]{5}$", message = "Invalid Indian pincode (6 digits)")
        private String pincode;

        private String phone;
        private String email;
        private String bio;
        private Boolean available = true;
    }

    // ─── Response ────────────────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DoctorResponse {

        private Long id;
        private String name;
        private String specialization;
        private String location;
        private String pincode;
        private String phone;
        private String email;
        private String bio;
        private boolean available;
        private String createdAt;
    }

    // ─── List Wrapper ────────────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DoctorListResponse {

        private java.util.List<DoctorResponse> doctors;
        private long totalCount;
    }
}
