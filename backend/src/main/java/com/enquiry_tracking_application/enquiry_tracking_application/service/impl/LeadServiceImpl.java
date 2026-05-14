package com.enquiry_tracking_application.enquiry_tracking_application.service.impl;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.Lead;
import com.enquiry_tracking_application.enquiry_tracking_application.repository.LeadRepository;
import com.enquiry_tracking_application.enquiry_tracking_application.service.LeadService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeadServiceImpl implements LeadService {

    private final LeadRepository leadRepository;

    @Override
    public Lead createLead(Lead lead) {

        lead.setCreatedAt(LocalDateTime.now());

        return leadRepository.save(lead);
    }

    @Override
    public List<Lead> getAllLeads() {

        return leadRepository.findAll();
    }

    @Override
    public Lead getLeadById(Long id) {

        return leadRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Lead Not Found")
                );
    }

    @Override
    public Lead updateLead(Long id, Lead lead) {

        Lead existing = getLeadById(id);

        existing.setCustomerName(lead.getCustomerName());

        existing.setMobileNumber(lead.getMobileNumber());

        existing.setEmail(lead.getEmail());

        existing.setDestination(lead.getDestination());

        existing.setTravelType(lead.getTravelType());

        existing.setTravelDate(lead.getTravelDate());

        existing.setNumberOfTravelers(
                lead.getNumberOfTravelers()
        );

        existing.setBudget(lead.getBudget());

        existing.setLeadSource(lead.getLeadSource());

        existing.setAssignedExecutive(
                lead.getAssignedExecutive()
        );

        existing.setNotes(lead.getNotes());

        existing.setStatus(lead.getStatus());

        existing.setUpdatedAt(LocalDateTime.now());

        return leadRepository.save(existing);
    }

    @Override
    public void deleteLead(Long id) {

        leadRepository.deleteById(id);
    }
}
