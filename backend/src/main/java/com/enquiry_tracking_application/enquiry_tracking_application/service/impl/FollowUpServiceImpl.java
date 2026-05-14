package com.enquiry_tracking_application.enquiry_tracking_application.service.impl;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.FollowUp;
import com.enquiry_tracking_application.enquiry_tracking_application.repository.FollowUpRepository;
import com.enquiry_tracking_application.enquiry_tracking_application.service.FollowUpService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FollowUpServiceImpl implements FollowUpService {

    private final FollowUpRepository followUpRepository;

    @Override
    public FollowUp createFollowUp(FollowUp followUp) {

        followUp.setCreatedAt(LocalDateTime.now());

        return followUpRepository.save(followUp);
    }

    @Override
    public List<FollowUp> getFollowUpsByLead(Long leadId) {

        return followUpRepository.findByLeadId(leadId);
    }

    @Override
    public List<FollowUp> getAllFollowUps() {

        return followUpRepository.findAll();
    }

    @Override
    public FollowUp getFollowUpById(Long id) {

        return followUpRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("FollowUp Not Found")
                );
    }

    @Override
    public FollowUp updateFollowUp(Long id, FollowUp followUp) {

        FollowUp existing = getFollowUpById(id);

        existing.setFollowUpDate(
                followUp.getFollowUpDate()
        );

        existing.setFollowUpType(
                followUp.getFollowUpType()
        );

        existing.setDiscussionNotes(
                followUp.getDiscussionNotes()
        );

        existing.setCustomerResponse(
                followUp.getCustomerResponse()
        );

        existing.setNextAction(
                followUp.getNextAction()
        );

        existing.setNextFollowUp(
                followUp.getNextFollowUp()
        );

        existing.setReminderSent(
                followUp.getReminderSent()
        );

        return followUpRepository.save(existing);
    }

    @Override
    public void deleteFollowUp(Long id) {

        followUpRepository.deleteById(id);
    }
}