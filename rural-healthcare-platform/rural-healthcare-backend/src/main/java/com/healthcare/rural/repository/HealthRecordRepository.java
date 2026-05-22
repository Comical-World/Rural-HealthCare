package com.healthcare.rural.repository;

import com.healthcare.rural.entity.HealthRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {

    List<HealthRecord> findByPatientIdOrderByVisitDateDesc(Long patientId);

    List<HealthRecord> findByDoctorIdOrderByVisitDateDesc(Long doctorId);

    @Query("""
        SELECT hr FROM HealthRecord hr
        JOIN FETCH hr.patient p
        LEFT JOIN FETCH hr.doctor d
        WHERE hr.patient.id = :patientId
        ORDER BY hr.visitDate DESC
    """)
    List<HealthRecord> findRecordsByPatientWithDetails(@Param("patientId") Long patientId);

    long countByPatientId(Long patientId);
}
