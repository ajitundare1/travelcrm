package com.enquiry_tracking_application.enquiry_tracking_application.service.impl;

import com.enquiry_tracking_application.enquiry_tracking_application.dto.AuthResponse;
import com.enquiry_tracking_application.enquiry_tracking_application.dto.LoginRequest;
import com.enquiry_tracking_application.enquiry_tracking_application.dto.RegisterRequest;
import com.enquiry_tracking_application.enquiry_tracking_application.entity.User;
import com.enquiry_tracking_application.enquiry_tracking_application.enums.Role;
import com.enquiry_tracking_application.enquiry_tracking_application.repository.UserRepository;
import com.enquiry_tracking_application.enquiry_tracking_application.security.JwtUtil;
import com.enquiry_tracking_application.enquiry_tracking_application.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder;

    private final JwtUtil jwtUtil;

    @Override
    public String register(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();

        user.setName(request.getName());

        user.setEmail(request.getEmail());

        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        // FIRST USER = ADMIN
        if (userRepository.count() == 0) {

            user.setRole(Role.ADMIN);

        } else {

            // ADMIN creates team members
            if (request.getRole() != null) {

                user.setRole(request.getRole());

            } else {

                user.setRole(Role.SALES_EXECUTIVE);
            }
        }

        userRepository.save(user);

        return "User Registered Successfully";
    }

    @Override
    public AuthResponse login(LoginRequest request) {

        User user = userRepository
                .findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword()
        )) {

            throw new RuntimeException("Invalid Password");
        }

        String token = jwtUtil.generateToken(
                user.getEmail()
        );

        return new AuthResponse(
                token,
                user
        );
    }
}