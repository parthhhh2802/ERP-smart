package org.example.erpbackend.config;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.User;
import org.example.erpbackend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class AdminBootstrapConfig {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap-admin.email:}")
    private String adminEmail;

    @Value("${app.bootstrap-admin.password:}")
    private String adminPassword;

    @Bean
    CommandLineRunner bootstrapAdminUser() {
        return args -> {
            if (adminEmail == null || adminEmail.isBlank()) return;
            if (adminPassword == null || adminPassword.isBlank()) return;

            final String email = adminEmail.trim();
            if (userRepository.findByEmail(email).isPresent()) return;

            User admin = User.builder()
                    .email(email)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(User.Role.ADMIN)
                    .build();

            userRepository.save(admin);
        };
    }
}
