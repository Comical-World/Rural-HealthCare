package com.healthcare.rural.repository;

import com.healthcare.rural.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    List<Doctor> findAllByOrderByNameAsc();

    List<Doctor> findByAvailableTrue();

    List<Doctor> findByPincode(String pincode);

    List<Doctor> findBySpecializationIgnoreCase(String specialization);

    @Query("""
        SELECT d FROM Doctor d
        WHERE (:pincode IS NULL OR d.pincode = :pincode)
          AND (:specialization IS NULL OR LOWER(d.specialization) = LOWER(:specialization))
          AND (:available IS NULL OR d.available = :available)
        ORDER BY d.name ASC
    """)
    List<Doctor> findWithFilters(
        @Param("pincode") String pincode,
        @Param("specialization") String specialization,
        @Param("available") Boolean available
    );

    @Query("SELECT DISTINCT d.specialization FROM Doctor d ORDER BY d.specialization ASC")
    List<String> findAllSpecializations();
}
