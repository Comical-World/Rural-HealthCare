package com.healthcare.rural.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;

public class AiDto {

    // ── Consult Request ───────────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ConsultRequest {

        @NotBlank(message = "Symptoms text is required")
        @Size(min = 3, max = 2000, message = "Symptoms must be between 3 and 2000 characters")
        private String symptoms;

        // Optional context fields for richer AI guidance
        private String patientAge;
        private String patientGender;
        private String knownConditions;
        private String currentMedications;
        private String language; // "en" or "hi"
    }

    // ── Consult Response ──────────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ConsultResponse {

        private String summary;
        private String possibleConditions;
        private String recommendedActions;
        private String urgencyLevel;          // LOW / MEDIUM / HIGH / EMERGENCY
        private String urgencyExplanation;
        private String homeRemedies;
        private String whenToSeeDoctor;
        private String disclaimer;
        private String rawResponse;           // fallback if parsing fails
        private boolean structuredParsed;     // true if JSON parsed successfully
        private long processingTimeMs;
    }

    // ── Chat Message (for multi-turn history in frontend) ────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ChatMessage {
        private String role;     // "user" | "assistant"
        private String content;
        private String timestamp;
        private ConsultResponse structuredData; // only for assistant messages
    }
}
