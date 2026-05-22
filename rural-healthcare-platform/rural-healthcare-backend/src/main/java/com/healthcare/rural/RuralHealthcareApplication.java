package com.healthcare.rural;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class RuralHealthcareApplication {

    public static void main(String[] args) {
        SpringApplication.run(RuralHealthcareApplication.class, args);
        System.out.println("""
                ╔══════════════════════════════════════════════════╗
                ║     Rural Healthcare Platform - STARTED          ║
                ║     Base URL : http://localhost:8080              ║
                ║     Health   : GET /api/health                   ║
                ║     Login    : POST /api/auth/login               ║
                ║     Register : POST /api/auth/register            ║
                ╚══════════════════════════════════════════════════╝
                """);
    }
}
