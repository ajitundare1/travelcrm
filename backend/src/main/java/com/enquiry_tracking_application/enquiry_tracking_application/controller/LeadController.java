package com.enquiry_tracking_application.enquiry_tracking_application.controller;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.Lead;
import com.enquiry_tracking_application.enquiry_tracking_application.service.LeadService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leads")
@RequiredArgsConstructor
public class LeadController {

    private final LeadService leadService;

    @PostMapping
    public ResponseEntity<Lead> createLead(
            @RequestBody Lead lead
    ) {

        return ResponseEntity.ok(
                leadService.createLead(lead)
        );
    }

    @GetMapping
    public ResponseEntity<List<Lead>> getAllLeads() {

        return ResponseEntity.ok(
                leadService.getAllLeads()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Lead> getLeadById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                leadService.getLeadById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Lead> updateLead(
            @PathVariable Long id,
            @RequestBody Lead lead
    ) {

        return ResponseEntity.ok(
                leadService.updateLead(id, lead)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteLead(
            @PathVariable Long id
    ) {

        leadService.deleteLead(id);

        return ResponseEntity.ok(
                "Lead Deleted Successfully"
        );
    }
}