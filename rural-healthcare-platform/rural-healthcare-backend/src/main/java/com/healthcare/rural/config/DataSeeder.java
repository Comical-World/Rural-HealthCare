package com.healthcare.rural.config;

import com.healthcare.rural.entity.User;
import com.healthcare.rural.repository.UserRepository;
import com.healthcare.rural.service.DoctorService;
import com.healthcare.rural.service.PatientService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    private final UserRepository    userRepository;
    private final PasswordEncoder   passwordEncoder;
    private final DoctorService     doctorService;
    private final PatientService    patientService;

    @Bean
    public CommandLineRunner seedData() {
        return args -> {
            seedAdminUser();
            seedDemoPatient();
            doctorService.seedSampleDoctors();
            patientService.seedSamplePatients();
        };
    }

    private void seedAdminUser() {
        String adminEmail = "admin@healthcare.com";
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = User.builder()
                    .fullName("System Administrator")
                    .email(adminEmail)
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(User.Role.ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
            log.info("✅ Admin user seeded: {} | password: Admin@123", adminEmail);
        } else {
            log.info("ℹ️  Admin user already exists: {}", adminEmail);
        }
    }

    private void seedDemoPatient() {
        String patientEmail = "patient@healthcare.com";
        if (!userRepository.existsByEmail(patientEmail)) {
            User patient = User.builder()
                    .fullName("Demo Patient")
                    .email(patientEmail)
                    .password(passwordEncoder.encode("Patient@123"))
                    .role(User.Role.PATIENT)
                    .enabled(true)
                    .build();
            userRepository.save(patient);
            log.info("✅ Demo patient seeded: {} | password: Patient@123", patientEmail);
        }
    }
}
