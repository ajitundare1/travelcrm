package com.enquiry_tracking_application.enquiry_tracking_application.repository;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.FollowUp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FollowUpRepository
        extends JpaRepository<FollowUp, Long> {

    List<FollowUp> findByLeadId(Long leadId);
}