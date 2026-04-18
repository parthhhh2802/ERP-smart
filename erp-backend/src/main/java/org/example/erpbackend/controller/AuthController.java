package org.example.erpbackend.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.User;
import org.example.erpbackend.repository.UserRepository;
import org.example.erpbackend.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank String password,
            User.Role role
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record AuthResponse(
            String token,
            String email,
            User.Role role
    ) {}

    public record ErrorResponse(String message) {}

    @PostMapping("/register")
        public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.findByEmail(request.email()).isPresent()) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                        .body(new ErrorResponse("Email is already registered"));
        }

                User.Role effectiveRole;
                if (request.role() != null) {
                        effectiveRole = request.role();
                } else {
                        // Match the frontend UX: first user becomes admin, others default to staff.
                        effectiveRole = userRepository.count() == 0 ? User.Role.ADMIN : User.Role.STAFF;
                }

        User user = User.builder()
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                                .role(effectiveRole)
                .build();
        userRepository.save(user);

        // Build UserDetails directly to avoid a re-query that can fail before flush/commit.
        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
        String token = jwtUtil.generateToken(userDetails);

        return ResponseEntity.status(201).body(new AuthResponse(token, user.getEmail(), user.getRole()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.password())
            );
        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("Invalid email or password"));
        }

        User user = userRepository
                .findByEmail(request.email())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        // Same approach as register: token subject is username (email), so no DB round-trip needed.
        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
        String token = jwtUtil.generateToken(userDetails);

        return ResponseEntity.ok(new AuthResponse(token, user.getEmail(), user.getRole()));
    }

        @PostMapping("/admin/login")
        public ResponseEntity<?> adminLogin(@Valid @RequestBody LoginRequest request) {
                ResponseEntity<?> loginResponse = login(request);
                if (!loginResponse.getStatusCode().is2xxSuccessful()) return loginResponse;

                User user = userRepository
                                .findByEmail(request.email())
                                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

                if (user.getRole() != User.Role.ADMIN) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                        .body(new ErrorResponse("Admin access required"));
                }

                // Issue token again to ensure response is consistent even if login() implementation changes later.
                UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                                .username(user.getEmail())
                                .password(user.getPassword())
                                .roles(user.getRole().name())
                                .build();
                String token = jwtUtil.generateToken(userDetails);

                return ResponseEntity.ok(new AuthResponse(token, user.getEmail(), user.getRole()));
        }
}
