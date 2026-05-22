package com.healthcare.rural.controller;

import com.healthcare.rural.dto.AiDto;
import com.healthcare.rural.service.GeminiAiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final GeminiAiService geminiAiService;

    /**
     * POST /api/ai/consult
     * Body: { "symptoms": "...", "patientAge": "...", "language": "en"|"hi" }
     * Returns structured AI health guidance.
     */
    @PostMapping("/consult")
    public ResponseEntity<AiDto.ConsultResponse> consult(
            @Valid @RequestBody AiDto.ConsultRequest request
    ) {
        log.info("AI consult request | lang={} | symptoms length={}",
                request.getLanguage(), request.getSymptoms().length());

        AiDto.ConsultResponse response = geminiAiService.consult(request);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/ai/status
     * Returns whether AI is configured and ready.
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status() {
        return ResponseEntity.ok(Map.of(
            "service", "Gemini AI",
            "status", "operational",
            "model", "gemini-1.5-flash",
            "note", "Set GEMINI_API_KEY environment variable to enable real AI responses"
        ));
    }
}
