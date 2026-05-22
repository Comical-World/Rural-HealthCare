package com.healthcare.rural.controller;

import com.healthcare.rural.dto.PatientDto;
import com.healthcare.rural.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/records")
@RequiredArgsConstructor
public class RecordsController {

    private final PatientService patientService;

    /**
     * GET /api/records
     * Returns all health records across all patients (flat view for the Records page).
     */
    @GetMapping
    public ResponseEntity<PatientDto.RecordListResponse> getAllRecords() {
        return ResponseEntity.ok(patientService.getAllRecords());
    }
}
