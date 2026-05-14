package com.enquiry_tracking_application.enquiry_tracking_application.controller;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.User;
import com.enquiry_tracking_application.enquiry_tracking_application.enums.Role;
import com.enquiry_tracking_application.enquiry_tracking_application.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    // GET ALL USERS
    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {

        return ResponseEntity.ok(
                userRepository.findAll()
        );
    }

    // GET SALES EXECUTIVES
    @GetMapping("/executives")
    public ResponseEntity<List<User>> getExecutives() {

        return ResponseEntity.ok(
                userRepository.findByRole(Role.SALES_EXECUTIVE)
        );
    }

    // DELETE USER
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(
            @PathVariable Long id
    ) {

        userRepository.deleteById(id);

        return ResponseEntity.ok("User Deleted Successfully");
    }
}