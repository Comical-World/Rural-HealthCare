package com.healthcare.rural.repository;

import com.healthcare.rural.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    List<Patient> findAllByOrderByFullNameAsc();

    List<Patient> findByActiveTrue();

    @Query("""
        SELECT p FROM Patient p
        WHERE (:search IS NULL OR
               LOWER(p.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR
               p.phone LIKE CONCAT('%', :search, '%') OR
               p.pincode LIKE CONCAT('%', :search, '%') OR
               LOWER(p.village) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:active IS NULL OR p.active = :active)
        ORDER BY p.fullName ASC
    """)
    List<Patient> searchPatients(
        @Param("search") String search,
        @Param("active") Boolean active
    );

    boolean existsByPhone(String phone);
}
