package com.healthcare.rural.dto;

import com.healthcare.rural.entity.HealthRecord;
import com.healthcare.rural.entity.Patient;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

import java.util.List;

public class PatientDto {

    // ─── Patient Request ─────────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PatientRequest {

        @NotBlank(message = "Full name is required")
        private String fullName;

        private String dateOfBirth;   // ISO: yyyy-MM-dd

        private Patient.Gender gender;

        @Pattern(regexp = "^[+]?[0-9]{10,13}$", message = "Invalid phone number")
        private String phone;

        private String email;

        @NotBlank(message = "Village is required")
        private String village;

        @NotBlank(message = "District is required")
        private String district;

        @NotBlank(message = "State is required")
        private String state;

        @Pattern(regexp = "^[1-9][0-9]{5}$", message = "Invalid pincode")
        private String pincode;

        private String knownAllergies;
        private String chronicConditions;
        private String bloodGroup;
    }

    // ─── Patient Response ─────────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PatientResponse {
        private Long id;
        private String fullName;
        private String dateOfBirth;
        private String gender;
        private String phone;
        private String email;
        private String village;
        private String district;
        private String state;
        private String pincode;
        private String knownAllergies;
        private String chronicConditions;
        private String bloodGroup;
        private boolean active;
        private int recordCount;
        private String createdAt;
    }

    // ─── Patient List Response ────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PatientListResponse {
        private List<PatientResponse> patients;
        private long totalCount;
    }

    // ─── Health Record Request ────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class HealthRecordRequest {

        @NotBlank(message = "Title is required")
        private String title;

        private HealthRecord.RecordType recordType;

        private Long doctorId;

        private String symptoms;
        private String diagnosis;
        private String prescription;
        private String notes;

        private String visitDate;    // ISO: yyyy-MM-dd
        private String followUpDate; // ISO: yyyy-MM-dd
    }

    // ─── Health Record Response ───────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class HealthRecordResponse {
        private Long id;
        private Long patientId;
        private String patientName;
        private Long doctorId;
        private String doctorName;
        private String title;
        private String recordType;
        private String symptoms;
        private String diagnosis;
        private String prescription;
        private String notes;
        private String visitDate;
        private String followUpDate;
        private String createdAt;
    }

    // ─── Records List Response ────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class RecordListResponse {
        private List<HealthRecordResponse> records;
        private long totalCount;
    }
}
