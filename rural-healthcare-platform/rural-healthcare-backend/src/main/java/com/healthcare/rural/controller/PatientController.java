package com.healthcare.rural.controller;

import com.healthcare.rural.dto.PatientDto;
import com.healthcare.rural.service.PatientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService patientService;

    // ── Patients ──────────────────────────────────────────────────────────────

    /** GET /api/patients?search=&active= */
    @GetMapping
    public ResponseEntity<PatientDto.PatientListResponse> getAllPatients(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active) {
        return ResponseEntity.ok(patientService.getAllPatients(search, active));
    }

    /** GET /api/patients/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<PatientDto.PatientResponse> getPatient(@PathVariable Long id) {
        return ResponseEntity.ok(patientService.getPatientById(id));
    }

    /** POST /api/patients — any authenticated user */
    @PostMapping
    public ResponseEntity<PatientDto.PatientResponse> createPatient(
            @Valid @RequestBody PatientDto.PatientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientService.createPatient(request));
    }

    /** PUT /api/patients/{id} */
    @PutMapping("/{id}")
    public ResponseEntity<PatientDto.PatientResponse> updatePatient(
            @PathVariable Long id,
            @Valid @RequestBody PatientDto.PatientRequest request) {
        return ResponseEntity.ok(patientService.updatePatient(id, request));
    }

    /** DELETE /api/patients/{id} — ADMIN only */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deletePatient(@PathVariable Long id) {
        patientService.deletePatient(id);
        return ResponseEntity.ok(Map.of("message", "Patient deleted", "id", id.toString()));
    }

    // ── Nested Health Records ─────────────────────────────────────────────────

    /** GET /api/patients/{patientId}/records */
    @GetMapping("/{patientId}/records")
    public ResponseEntity<PatientDto.RecordListResponse> getRecords(
            @PathVariable Long patientId) {
        return ResponseEntity.ok(patientService.getRecordsByPatient(patientId));
    }

    /** POST /api/patients/{patientId}/records */
    @PostMapping("/{patientId}/records")
    public ResponseEntity<PatientDto.HealthRecordResponse> createRecord(
            @PathVariable Long patientId,
            @Valid @RequestBody PatientDto.HealthRecordRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(patientService.createRecord(patientId, request));
    }

    /** PUT /api/patients/{patientId}/records/{recordId} */
    @PutMapping("/{patientId}/records/{recordId}")
    public ResponseEntity<PatientDto.HealthRecordResponse> updateRecord(
            @PathVariable Long patientId,
            @PathVariable Long recordId,
            @Valid @RequestBody PatientDto.HealthRecordRequest request) {
        return ResponseEntity.ok(patientService.updateRecord(patientId, recordId, request));
    }

    /** DELETE /api/patients/{patientId}/records/{recordId} */
    @DeleteMapping("/{patientId}/records/{recordId}")
    public ResponseEntity<Map<String, String>> deleteRecord(
            @PathVariable Long patientId,
            @PathVariable Long recordId) {
        patientService.deleteRecord(patientId, recordId);
        return ResponseEntity.ok(Map.of("message", "Record deleted"));
    }
}
