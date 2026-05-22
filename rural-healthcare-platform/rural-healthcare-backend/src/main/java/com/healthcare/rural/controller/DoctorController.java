package com.healthcare.rural.controller;

import com.healthcare.rural.dto.DoctorDto;
import com.healthcare.rural.service.DoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    /**
     * GET /api/doctors
     * Authenticated users can list doctors.
     * Optional query params: pincode, specialization, available
     */
    @GetMapping
    public ResponseEntity<DoctorDto.DoctorListResponse> getAllDoctors(
            @RequestParam(required = false) String pincode,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) Boolean available
    ) {
        return ResponseEntity.ok(
            doctorService.getAllDoctors(pincode, specialization, available)
        );
    }

    /**
     * GET /api/doctors/{id}
     * Get a single doctor by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<DoctorDto.DoctorResponse> getDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    /**
     * POST /api/doctors
     * ADMIN only — create a new doctor.
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DoctorDto.DoctorResponse> createDoctor(
            @Valid @RequestBody DoctorDto.DoctorRequest request
    ) {
        DoctorDto.DoctorResponse response = doctorService.createDoctor(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * PUT /api/doctors/{id}
     * ADMIN only — update an existing doctor.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DoctorDto.DoctorResponse> updateDoctor(
            @PathVariable Long id,
            @Valid @RequestBody DoctorDto.DoctorRequest request
    ) {
        return ResponseEntity.ok(doctorService.updateDoctor(id, request));
    }

    /**
     * DELETE /api/doctors/{id}
     * ADMIN only — delete a doctor.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteDoctor(@PathVariable Long id) {
        doctorService.deleteDoctor(id);
        return ResponseEntity.ok(Map.of(
            "message", "Doctor deleted successfully",
            "id", id.toString()
        ));
    }

    /**
     * GET /api/doctors/specializations
     * Returns distinct list of all specializations.
     */
    @GetMapping("/specializations")
    public ResponseEntity<List<String>> getSpecializations() {
        return ResponseEntity.ok(doctorService.getSpecializations());
    }
}
