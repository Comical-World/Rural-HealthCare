package com.healthcare.rural.service;

import com.healthcare.rural.dto.DoctorDto;
import com.healthcare.rural.entity.Doctor;
import com.healthcare.rural.exception.AppException;
import com.healthcare.rural.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;

    // ─── Get All Doctors ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public DoctorDto.DoctorListResponse getAllDoctors(
            String pincode,
            String specialization,
            Boolean available
    ) {
        List<Doctor> doctors;

        boolean hasFilter = pincode != null || specialization != null || available != null;
        if (hasFilter) {
            doctors = doctorRepository.findWithFilters(pincode, specialization, available);
        } else {
            doctors = doctorRepository.findAllByOrderByNameAsc();
        }

        List<DoctorDto.DoctorResponse> responses = doctors.stream()
                .map(this::toResponse)
                .toList();

        return DoctorDto.DoctorListResponse.builder()
                .doctors(responses)
                .totalCount(responses.size())
                .build();
    }

    // ─── Get Single Doctor ───────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public DoctorDto.DoctorResponse getDoctorById(Long id) {
        Doctor doctor = findDoctorOrThrow(id);
        return toResponse(doctor);
    }

    // ─── Create Doctor (ADMIN only) ──────────────────────────────────────────

    @Transactional
    public DoctorDto.DoctorResponse createDoctor(DoctorDto.DoctorRequest request) {
        Doctor doctor = Doctor.builder()
                .name(request.getName().trim())
                .specialization(request.getSpecialization().trim())
                .location(request.getLocation().trim())
                .pincode(request.getPincode().trim())
                .phone(request.getPhone())
                .email(request.getEmail())
                .bio(request.getBio())
                .available(request.getAvailable() != null ? request.getAvailable() : true)
                .build();

        Doctor saved = doctorRepository.save(doctor);
        log.info("Doctor created: {} ({})", saved.getName(), saved.getSpecialization());
        return toResponse(saved);
    }

    // ─── Update Doctor (ADMIN only) ──────────────────────────────────────────

    @Transactional
    public DoctorDto.DoctorResponse updateDoctor(Long id, DoctorDto.DoctorRequest request) {
        Doctor doctor = findDoctorOrThrow(id);

        doctor.setName(request.getName().trim());
        doctor.setSpecialization(request.getSpecialization().trim());
        doctor.setLocation(request.getLocation().trim());
        doctor.setPincode(request.getPincode().trim());
        doctor.setPhone(request.getPhone());
        doctor.setEmail(request.getEmail());
        doctor.setBio(request.getBio());
        if (request.getAvailable() != null) {
            doctor.setAvailable(request.getAvailable());
        }

        Doctor updated = doctorRepository.save(doctor);
        log.info("Doctor updated: id={}", id);
        return toResponse(updated);
    }

    // ─── Delete Doctor (ADMIN only) ──────────────────────────────────────────

    @Transactional
    public void deleteDoctor(Long id) {
        Doctor doctor = findDoctorOrThrow(id);
        doctorRepository.delete(doctor);
        log.info("Doctor deleted: id={}", id);
    }

    // ─── Get Specializations ─────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<String> getSpecializations() {
        return doctorRepository.findAllSpecializations();
    }

    // ─── Seed Sample Doctors ─────────────────────────────────────────────────

    @Transactional
    public void seedSampleDoctors() {
        if (doctorRepository.count() == 0) {
            List<Doctor> samples = List.of(
                Doctor.builder()
                    .name("Dr. Priya Sharma")
                    .specialization("General Physician")
                    .location("Rampur Village, Rajasthan")
                    .pincode("302001")
                    .phone("+91-9876543210")
                    .bio("15 years experience in rural primary healthcare")
                    .available(true)
                    .build(),
                Doctor.builder()
                    .name("Dr. Arvind Mehta")
                    .specialization("Pediatrics")
                    .location("Chandan Nagar, Uttar Pradesh")
                    .pincode("226001")
                    .phone("+91-9765432109")
                    .bio("Specialist in child health and nutrition")
                    .available(true)
                    .build(),
                Doctor.builder()
                    .name("Dr. Sunita Rao")
                    .specialization("Gynecology")
                    .location("Bhilwara, Rajasthan")
                    .pincode("311001")
                    .phone("+91-9654321098")
                    .bio("Women's health expert serving rural communities")
                    .available(true)
                    .build(),
                Doctor.builder()
                    .name("Dr. Rajan Verma")
                    .specialization("Orthopedics")
                    .location("Muzaffarpur, Bihar")
                    .pincode("842001")
                    .phone("+91-9543210987")
                    .bio("Bone and joint specialist with mobile clinic")
                    .available(false)
                    .build()
            );
            doctorRepository.saveAll(samples);
            log.info("✅ Seeded {} sample doctors", samples.size());
        }
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private Doctor findDoctorOrThrow(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() ->
                    new AppException("Doctor not found with id: " + id, HttpStatus.NOT_FOUND)
                );
    }

    private DoctorDto.DoctorResponse toResponse(Doctor doctor) {
        return DoctorDto.DoctorResponse.builder()
                .id(doctor.getId())
                .name(doctor.getName())
                .specialization(doctor.getSpecialization())
                .location(doctor.getLocation())
                .pincode(doctor.getPincode())
                .phone(doctor.getPhone())
                .email(doctor.getEmail())
                .bio(doctor.getBio())
                .available(doctor.isAvailable())
                .createdAt(doctor.getCreatedAt() != null
                    ? doctor.getCreatedAt().toString() : null)
                .build();
    }
}
