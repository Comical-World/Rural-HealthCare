package com.healthcare.rural.service;

import com.healthcare.rural.dto.PatientDto;
import com.healthcare.rural.entity.Doctor;
import com.healthcare.rural.entity.HealthRecord;
import com.healthcare.rural.entity.Patient;
import com.healthcare.rural.exception.AppException;
import com.healthcare.rural.repository.DoctorRepository;
import com.healthcare.rural.repository.HealthRecordRepository;
import com.healthcare.rural.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository      patientRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final DoctorRepository       doctorRepository;

    // ── Patients ─────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PatientDto.PatientListResponse getAllPatients(String search, Boolean active) {
        List<Patient> patients = (search != null && !search.isBlank())
                ? patientRepository.searchPatients(search.trim(), active)
                : (active != null
                    ? patientRepository.searchPatients(null, active)
                    : patientRepository.findAllByOrderByFullNameAsc());

        List<PatientDto.PatientResponse> responses = patients.stream()
                .map(this::toPatientResponse).toList();

        return PatientDto.PatientListResponse.builder()
                .patients(responses)
                .totalCount(responses.size())
                .build();
    }

    @Transactional(readOnly = true)
    public PatientDto.PatientResponse getPatientById(Long id) {
        return toPatientResponse(findPatientOrThrow(id));
    }

    @Transactional
    public PatientDto.PatientResponse createPatient(PatientDto.PatientRequest req) {
        Patient patient = Patient.builder()
                .fullName(req.getFullName().trim())
                .dateOfBirth(parseDate(req.getDateOfBirth()))
                .gender(req.getGender() != null ? req.getGender() : Patient.Gender.OTHER)
                .phone(req.getPhone())
                .email(req.getEmail())
                .village(req.getVillage().trim())
                .district(req.getDistrict().trim())
                .state(req.getState().trim())
                .pincode(req.getPincode())
                .knownAllergies(req.getKnownAllergies())
                .chronicConditions(req.getChronicConditions())
                .bloodGroup(req.getBloodGroup())
                .active(true)
                .build();

        Patient saved = patientRepository.save(patient);
        log.info("Patient created: {} (id={})", saved.getFullName(), saved.getId());
        return toPatientResponse(saved);
    }

    @Transactional
    public PatientDto.PatientResponse updatePatient(Long id, PatientDto.PatientRequest req) {
        Patient patient = findPatientOrThrow(id);
        patient.setFullName(req.getFullName().trim());
        patient.setDateOfBirth(parseDate(req.getDateOfBirth()));
        patient.setGender(req.getGender() != null ? req.getGender() : patient.getGender());
        patient.setPhone(req.getPhone());
        patient.setEmail(req.getEmail());
        patient.setVillage(req.getVillage().trim());
        patient.setDistrict(req.getDistrict().trim());
        patient.setState(req.getState().trim());
        patient.setPincode(req.getPincode());
        patient.setKnownAllergies(req.getKnownAllergies());
        patient.setChronicConditions(req.getChronicConditions());
        patient.setBloodGroup(req.getBloodGroup());
        return toPatientResponse(patientRepository.save(patient));
    }

    @Transactional
    public void deletePatient(Long id) {
        patientRepository.delete(findPatientOrThrow(id));
        log.info("Patient deleted: id={}", id);
    }

    // ── Health Records ────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PatientDto.RecordListResponse getRecordsByPatient(Long patientId) {
        findPatientOrThrow(patientId); // verify patient exists
        List<HealthRecord> records =
                healthRecordRepository.findRecordsByPatientWithDetails(patientId);
        List<PatientDto.HealthRecordResponse> responses =
                records.stream().map(this::toRecordResponse).toList();
        return PatientDto.RecordListResponse.builder()
                .records(responses).totalCount(responses.size()).build();
    }

    @Transactional(readOnly = true)
    public PatientDto.RecordListResponse getAllRecords() {
        List<PatientDto.HealthRecordResponse> responses =
                healthRecordRepository.findAll().stream()
                        .map(this::toRecordResponse).toList();
        return PatientDto.RecordListResponse.builder()
                .records(responses).totalCount(responses.size()).build();
    }

    @Transactional
    public PatientDto.HealthRecordResponse createRecord(
            Long patientId, PatientDto.HealthRecordRequest req) {

        Patient patient = findPatientOrThrow(patientId);
        Doctor  doctor  = req.getDoctorId() != null
                ? doctorRepository.findById(req.getDoctorId()).orElse(null) : null;

        HealthRecord record = HealthRecord.builder()
                .patient(patient)
                .doctor(doctor)
                .title(req.getTitle().trim())
                .recordType(req.getRecordType() != null
                        ? req.getRecordType() : HealthRecord.RecordType.CONSULTATION)
                .symptoms(req.getSymptoms())
                .diagnosis(req.getDiagnosis())
                .prescription(req.getPrescription())
                .notes(req.getNotes())
                .visitDate(parseDate(req.getVisitDate()) != null
                        ? parseDate(req.getVisitDate()) : LocalDate.now())
                .followUpDate(parseDate(req.getFollowUpDate()))
                .build();

        HealthRecord saved = healthRecordRepository.save(record);
        log.info("Health record created: id={} for patient id={}", saved.getId(), patientId);
        return toRecordResponse(saved);
    }

    @Transactional
    public PatientDto.HealthRecordResponse updateRecord(
            Long patientId, Long recordId, PatientDto.HealthRecordRequest req) {

        findPatientOrThrow(patientId);
        HealthRecord record = healthRecordRepository.findById(recordId)
                .orElseThrow(() -> new AppException("Record not found: " + recordId, HttpStatus.NOT_FOUND));

        if (!record.getPatient().getId().equals(patientId)) {
            throw new AppException("Record does not belong to this patient", HttpStatus.BAD_REQUEST);
        }

        Doctor doctor = req.getDoctorId() != null
                ? doctorRepository.findById(req.getDoctorId()).orElse(null) : record.getDoctor();

        record.setTitle(req.getTitle().trim());
        record.setRecordType(req.getRecordType() != null ? req.getRecordType() : record.getRecordType());
        record.setDoctor(doctor);
        record.setSymptoms(req.getSymptoms());
        record.setDiagnosis(req.getDiagnosis());
        record.setPrescription(req.getPrescription());
        record.setNotes(req.getNotes());
        if (req.getVisitDate() != null) record.setVisitDate(parseDate(req.getVisitDate()));
        record.setFollowUpDate(parseDate(req.getFollowUpDate()));

        return toRecordResponse(healthRecordRepository.save(record));
    }

    @Transactional
    public void deleteRecord(Long patientId, Long recordId) {
        findPatientOrThrow(patientId);
        HealthRecord record = healthRecordRepository.findById(recordId)
                .orElseThrow(() -> new AppException("Record not found", HttpStatus.NOT_FOUND));
        if (!record.getPatient().getId().equals(patientId)) {
            throw new AppException("Record does not belong to this patient", HttpStatus.BAD_REQUEST);
        }
        healthRecordRepository.delete(record);
        log.info("Record deleted: id={}", recordId);
    }

    // ── Seeder ────────────────────────────────────────────────────────────────

    @Transactional
    public void seedSamplePatients() {
        if (patientRepository.count() == 0) {
            List<Patient> samples = List.of(
                Patient.builder()
                    .fullName("Ramesh Kumar")
                    .dateOfBirth(LocalDate.of(1980, 4, 15))
                    .gender(Patient.Gender.MALE)
                    .phone("9876543210")
                    .village("Khera Khurd").district("Jaipur").state("Rajasthan")
                    .pincode("302001").bloodGroup("B+")
                    .chronicConditions("Type 2 Diabetes").active(true).build(),
                Patient.builder()
                    .fullName("Sunita Devi")
                    .dateOfBirth(LocalDate.of(1992, 8, 22))
                    .gender(Patient.Gender.FEMALE)
                    .phone("9765432109")
                    .village("Neem Ka Thana").district("Sikar").state("Rajasthan")
                    .pincode("332713").bloodGroup("O+")
                    .knownAllergies("Penicillin").active(true).build(),
                Patient.builder()
                    .fullName("Mohan Lal")
                    .dateOfBirth(LocalDate.of(1955, 12, 3))
                    .gender(Patient.Gender.MALE)
                    .phone("9654321098")
                    .village("Rampur").district("Lucknow").state("Uttar Pradesh")
                    .pincode("226001").bloodGroup("A+")
                    .chronicConditions("Hypertension, Arthritis").active(true).build()
            );
            patientRepository.saveAll(samples);
            log.info("✅ Seeded {} sample patients", samples.size());
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Patient findPatientOrThrow(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new AppException("Patient not found: " + id, HttpStatus.NOT_FOUND));
    }

    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isBlank()) return null;
        try { return LocalDate.parse(dateStr); } catch (Exception e) { return null; }
    }

    private PatientDto.PatientResponse toPatientResponse(Patient p) {
        return PatientDto.PatientResponse.builder()
                .id(p.getId())
                .fullName(p.getFullName())
                .dateOfBirth(p.getDateOfBirth() != null ? p.getDateOfBirth().toString() : null)
                .gender(p.getGender() != null ? p.getGender().name() : null)
                .phone(p.getPhone())
                .email(p.getEmail())
                .village(p.getVillage())
                .district(p.getDistrict())
                .state(p.getState())
                .pincode(p.getPincode())
                .knownAllergies(p.getKnownAllergies())
                .chronicConditions(p.getChronicConditions())
                .bloodGroup(p.getBloodGroup())
                .active(p.isActive())
                .recordCount((int) healthRecordRepository.countByPatientId(p.getId()))
                .createdAt(p.getCreatedAt() != null ? p.getCreatedAt().toString() : null)
                .build();
    }

    private PatientDto.HealthRecordResponse toRecordResponse(HealthRecord r) {
        return PatientDto.HealthRecordResponse.builder()
                .id(r.getId())
                .patientId(r.getPatient().getId())
                .patientName(r.getPatient().getFullName())
                .doctorId(r.getDoctor() != null ? r.getDoctor().getId() : null)
                .doctorName(r.getDoctor() != null ? r.getDoctor().getName() : null)
                .title(r.getTitle())
                .recordType(r.getRecordType().name())
                .symptoms(r.getSymptoms())
                .diagnosis(r.getDiagnosis())
                .prescription(r.getPrescription())
                .notes(r.getNotes())
                .visitDate(r.getVisitDate() != null ? r.getVisitDate().toString() : null)
                .followUpDate(r.getFollowUpDate() != null ? r.getFollowUpDate().toString() : null)
                .createdAt(r.getCreatedAt() != null ? r.getCreatedAt().toString() : null)
                .build();
    }
}
