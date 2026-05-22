package com.healthcare.rural.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthcare.rural.dto.AiDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class GeminiAiService {

    private String geminiApiKey = "AIzaSyB7Ucak-H14Yk4qpGiWD3AXRS5XzU3tUTU";

    private static final String GEMINI_URL =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper  = new ObjectMapper();

    // ── Main consultation method ──────────────────────────────────────────────

    public AiDto.ConsultResponse consult(AiDto.ConsultRequest request) {
        long start = System.currentTimeMillis();

        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            log.warn("GEMINI_API_KEY not configured — returning demo response");
            return buildDemoResponse(request, System.currentTimeMillis() - start);
        }

        try {
            String prompt    = buildPrompt(request);
            String rawText   = callGeminiApi(prompt);
            long   elapsed   = System.currentTimeMillis() - start;

            return parseStructuredResponse(rawText, elapsed);

        } catch (Exception e) {
          log.error("Gemini API FULL ERROR:", e);
            return AiDto.ConsultResponse.builder()
                    .rawResponse("AI service temporarily unavailable. Please try again or consult a doctor directly.")
                    .structuredParsed(false)
                    .urgencyLevel("UNKNOWN")
                    .disclaimer(getDisclaimer(request.getLanguage()))
                    .processingTimeMs(System.currentTimeMillis() - start)
                    .build();
        }
    }

    // ── Prompt builder ────────────────────────────────────────────────────────

    private String buildPrompt(AiDto.ConsultRequest req) {
        boolean isHindi = "hi".equalsIgnoreCase(req.getLanguage());

        StringBuilder sb = new StringBuilder();
        sb.append("You are a rural healthcare assistant AI helping patients in India. ");
        sb.append("A patient reports the following symptoms. Provide structured medical guidance.\n\n");
        sb.append("SYMPTOMS: ").append(req.getSymptoms()).append("\n");

        if (req.getPatientAge() != null && !req.getPatientAge().isBlank())
            sb.append("AGE: ").append(req.getPatientAge()).append("\n");
        if (req.getPatientGender() != null && !req.getPatientGender().isBlank())
            sb.append("GENDER: ").append(req.getPatientGender()).append("\n");
        if (req.getKnownConditions() != null && !req.getKnownConditions().isBlank())
            sb.append("KNOWN CONDITIONS: ").append(req.getKnownConditions()).append("\n");
        if (req.getCurrentMedications() != null && !req.getCurrentMedications().isBlank())
            sb.append("CURRENT MEDICATIONS: ").append(req.getCurrentMedications()).append("\n");

        if (isHindi) {
            sb.append("\nRespond in Hindi language.\n");
        }

        sb.append("""
            
            Respond ONLY with a valid JSON object (no markdown, no backticks) in this exact structure:
            {
              "summary": "Brief 1-2 sentence summary of the situation",
              "possibleConditions": "List of 2-4 possible conditions based on symptoms",
              "recommendedActions": "Specific actionable steps the patient should take",
              "urgencyLevel": "LOW or MEDIUM or HIGH or EMERGENCY",
              "urgencyExplanation": "Why this urgency level was assigned",
              "homeRemedies": "Safe home remedies if applicable, or 'None recommended'",
              "whenToSeeDoctor": "Specific signs/symptoms that mean they must see a doctor immediately"
            }
            
            URGENCY LEVELS:
            - LOW: Minor issue, manageable at home
            - MEDIUM: Should see a doctor within 1-3 days
            - HIGH: Should see a doctor today
            - EMERGENCY: Go to emergency room immediately
            
            Be compassionate, clear, and practical for rural patients who may have limited access to healthcare.
            """);

        return sb.toString();
    }

    // ── Gemini API call ───────────────────────────────────────────────────────

    private String callGeminiApi(String prompt) {
        String url = GEMINI_URL + "?key=" + geminiApiKey;

        Map<String, Object> requestBody = Map.of(
            "contents", List.of(
                Map.of("parts", List.of(Map.of("text", prompt)))
            ),
            "generationConfig", Map.of(
                "temperature", 0.3,
                "maxOutputTokens", 1024,
                "topP", 0.8
            ),
           "safetySettings", List.of(
                Map.of("category", "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold", "BLOCK_ONLY_HIGH")
)
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("Gemini API returned: " + response.getStatusCode());
        }

        // Extract text from Gemini response structure
        JsonNode root     = parseJson(response.getBody());
        JsonNode textNode = root.path("candidates").get(0)
                               .path("content").path("parts").get(0)
                               .path("text");

        if (textNode.isMissingNode()) {
            throw new RuntimeException("Unexpected Gemini response structure");
        }

        return textNode.asText().trim();
    }

    // ── Response parser ───────────────────────────────────────────────────────

    private AiDto.ConsultResponse parseStructuredResponse(String rawText, long elapsed) {
        // Strip any accidental markdown fences
        String clean = rawText
                .replaceAll("```json\\s*", "")
                .replaceAll("```\\s*", "")
                .trim();

        try {
            JsonNode json = objectMapper.readTree(clean);

            return AiDto.ConsultResponse.builder()
                    .summary(            textOf(json, "summary"))
                    .possibleConditions( textOf(json, "possibleConditions"))
                    .recommendedActions( textOf(json, "recommendedActions"))
                    .urgencyLevel(       textOf(json, "urgencyLevel").toUpperCase())
                    .urgencyExplanation( textOf(json, "urgencyExplanation"))
                    .homeRemedies(       textOf(json, "homeRemedies"))
                    .whenToSeeDoctor(    textOf(json, "whenToSeeDoctor"))
                    .disclaimer(         "⚠ This AI guidance is for informational purposes only and does not replace professional medical advice. Always consult a qualified doctor for diagnosis and treatment.")
                    .rawResponse(rawText)
                    .structuredParsed(true)
                    .processingTimeMs(elapsed)
                    .build();

        } catch (Exception e) {
            log.warn("Could not parse structured JSON from Gemini response, returning raw: {}", e.getMessage());
            return AiDto.ConsultResponse.builder()
                    .rawResponse(rawText)
                    .structuredParsed(false)
                    .urgencyLevel("UNKNOWN")
                    .disclaimer("⚠ This AI guidance is for informational purposes only.")
                    .processingTimeMs(elapsed)
                    .build();
        }
    }

    // ── Demo response (no API key) ────────────────────────────────────────────

    private AiDto.ConsultResponse buildDemoResponse(AiDto.ConsultRequest req, long elapsed) {
        boolean isHindi = "hi".equalsIgnoreCase(req.getLanguage());

        if (isHindi) {
            return AiDto.ConsultResponse.builder()
                    .summary("आपके लक्षणों का विश्लेषण किया गया है। यह एक डेमो प्रतिक्रिया है।")
                    .possibleConditions("सामान्य सर्दी, वायरल बुखार, या मौसमी एलर्जी हो सकती है।")
                    .recommendedActions("पर्याप्त आराम करें, खूब पानी पिएं, और हल्का खाना खाएं।")
                    .urgencyLevel("LOW")
                    .urgencyExplanation("लक्षण सामान्य प्रतीत होते हैं और घर पर प्रबंधनीय हैं।")
                    .homeRemedies("अदरक-तुलसी की चाय, गर्म पानी से गरारे, भाप लें।")
                    .whenToSeeDoctor("यदि बुखार 3 दिनों से अधिक रहे, सांस लेने में कठिनाई हो, या लक्षण बिगड़ें।")
                    .disclaimer("⚠ यह AI मार्गदर्शन केवल सूचनात्मक उद्देश्यों के लिए है। कृपया डॉक्टर से परामर्श लें।")
                    .structuredParsed(true)
                    .processingTimeMs(elapsed)
                    .build();
        }

        return AiDto.ConsultResponse.builder()
                .summary("Your symptoms have been analyzed. (Demo mode — configure GEMINI_API_KEY for real AI responses.)")
                .possibleConditions("Common cold, viral fever, or seasonal allergies based on reported symptoms.")
                .recommendedActions("Rest adequately, stay hydrated with 8+ glasses of water, eat light nutritious meals, and monitor temperature.")
                .urgencyLevel("LOW")
                .urgencyExplanation("Symptoms appear mild and manageable at home with basic care.")
                .homeRemedies("Ginger-tulsi tea, warm saline gargle, steam inhalation, honey with warm water.")
                .whenToSeeDoctor("If fever persists beyond 3 days, difficulty breathing, chest pain, severe headache, or symptoms worsen significantly.")
                .disclaimer("⚠ This AI guidance is for informational purposes only and does not replace professional medical advice. Always consult a qualified doctor for diagnosis and treatment.")
                .structuredParsed(true)
                .processingTimeMs(elapsed)
                .build();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String textOf(JsonNode node, String field) {
        JsonNode n = node.path(field);
        return n.isMissingNode() || n.isNull() ? "" : n.asText();
    }

    private JsonNode parseJson(String json) {
        try { return objectMapper.readTree(json); }
        catch (Exception e) { throw new RuntimeException("Failed to parse JSON: " + e.getMessage()); }
    }

    private String getDisclaimer(String lang) {
        if ("hi".equalsIgnoreCase(lang)) {
            return "⚠ यह AI मार्गदर्शन केवल सूचनात्मक उद्देश्यों के लिए है।";
        }
        return "⚠ This AI guidance is for informational purposes only.";
    }
}
