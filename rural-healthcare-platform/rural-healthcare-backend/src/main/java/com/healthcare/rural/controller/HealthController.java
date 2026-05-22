package com.healthcare.rural.controller;

import com.healthcare.rural.repository.DoctorRepository;
import com.healthcare.rural.repository.HealthRecordRepository;
import com.healthcare.rural.repository.PatientRepository;
import com.healthcare.rural.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HealthController {

    private final DoctorRepository       doctorRepository;
    private final PatientRepository      patientRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final UserRepository         userRepository;

    /** GET /api/health — public liveness check */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
            "status",    "UP",
            "service",   "Rural Healthcare Platform",
            "timestamp", LocalDateTime.now().toString(),
            "version",   "1.0.0"
        ));
    }

    /** GET /api/stats — authenticated live dashboard stats */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(Map.of(
            "totalDoctors",     doctorRepository.count(),
            "availableDoctors", (long) doctorRepository.findByAvailableTrue().size(),
            "totalPatients",    patientRepository.count(),
            "activePatients",   (long) patientRepository.findByActiveTrue().size(),
            "totalRecords",     healthRecordRepository.count(),
            "totalUsers",       userRepository.count(),
            "generatedAt",      LocalDateTime.now().toString()
        ));
    }
}
