package com.enquiry_tracking_application.enquiry_tracking_application.service;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.FollowUp;

import java.util.List;

public interface FollowUpService {

    FollowUp createFollowUp(FollowUp followUp);

    List<FollowUp> getFollowUpsByLead(Long leadId);

    List<FollowUp> getAllFollowUps();

    FollowUp getFollowUpById(Long id);

    FollowUp updateFollowUp(Long id, FollowUp followUp);

    void deleteFollowUp(Long id);
}