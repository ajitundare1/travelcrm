package com.enquiry_tracking_application.enquiry_tracking_application.repository;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.User;
import com.enquiry_tracking_application.enquiry_tracking_application.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    List<User> findByRole(Role role);
}
