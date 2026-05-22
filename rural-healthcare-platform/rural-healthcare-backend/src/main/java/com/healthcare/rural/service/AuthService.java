package com.healthcare.rural.service;

import com.healthcare.rural.dto.AuthDto;
import com.healthcare.rural.entity.User;
import com.healthcare.rural.exception.AppException;
import com.healthcare.rural.repository.UserRepository;
import com.healthcare.rural.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    // ─── Register ────────────────────────────────────────────────────────────

    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request) {
        // Check duplicate email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(
                "Email already registered: " + request.getEmail(),
                HttpStatus.CONFLICT
            );
        }

        // New users are PATIENT by default (ADMIN only via seeder)
        User.Role role = (request.getRole() == User.Role.ADMIN)
                ? User.Role.PATIENT  // Prevent self-registration as ADMIN
                : User.Role.PATIENT;

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .enabled(true)
                .build();

        User saved = userRepository.save(user);
        log.info("New user registered: {} ({})", saved.getEmail(), saved.getRole());

        String token = jwtService.generateToken(saved);
        return buildAuthResponse(saved, token);
    }

    // ─── Login ───────────────────────────────────────────────────────────────

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.getEmail(),
                    request.getPassword()
                )
            );
        } catch (BadCredentialsException e) {
            throw new AppException("Invalid email or password", HttpStatus.UNAUTHORIZED);
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                    new AppException("User not found", HttpStatus.NOT_FOUND)
                );

        if (!user.isEnabled()) {
            throw new AppException("Account is disabled", HttpStatus.FORBIDDEN);
        }

        String token = jwtService.generateToken(user);
        log.info("User logged in: {} ({})", user.getEmail(), user.getRole());

        return buildAuthResponse(user, token);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private AuthDto.AuthResponse buildAuthResponse(User user, String token) {
        return AuthDto.AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .expiresIn(jwtService.getExpirationMs())
                .build();
    }
}
