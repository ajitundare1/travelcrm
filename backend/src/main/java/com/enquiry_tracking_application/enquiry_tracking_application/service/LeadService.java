package com.enquiry_tracking_application.enquiry_tracking_application.service;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.Lead;

import java.util.List;

public interface LeadService {

    Lead createLead(Lead lead);

    List<Lead> getAllLeads();

    Lead getLeadById(Long id);

    Lead updateLead(Long id, Lead lead);

    void deleteLead(Long id);
}
