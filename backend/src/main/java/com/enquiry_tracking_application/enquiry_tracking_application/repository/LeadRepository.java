package com.enquiry_tracking_application.enquiry_tracking_application.repository;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.Lead;
import com.enquiry_tracking_application.enquiry_tracking_application.enums.LeadStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeadRepository extends JpaRepository<Lead, Long> {

    List<Lead> findByCustomerNameContainingIgnoreCase(String keyword);

    List<Lead> findByStatus(LeadStatus status);
}