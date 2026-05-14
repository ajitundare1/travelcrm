package com.enquiry_tracking_application.enquiry_tracking_application.controller;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.FollowUp;
import com.enquiry_tracking_application.enquiry_tracking_application.service.FollowUpService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/followups")
@RequiredArgsConstructor
public class FollowUpController {

    private final FollowUpService followUpService;

    @PostMapping
    public ResponseEntity<FollowUp> createFollowUp(
            @RequestBody FollowUp followUp
    ) {

        return ResponseEntity.ok(
                followUpService.createFollowUp(followUp)
        );
    }

    @GetMapping("/lead/{leadId}")
    public ResponseEntity<List<FollowUp>> getLeadFollowUps(
            @PathVariable Long leadId
    ) {

        return ResponseEntity.ok(
                followUpService.getFollowUpsByLead(leadId)
        );
    }

    @GetMapping
    public ResponseEntity<List<FollowUp>> getAllFollowUps() {

        return ResponseEntity.ok(
                followUpService.getAllFollowUps()
        );
    }
    @GetMapping("/{id}")
    public ResponseEntity<FollowUp> getFollowUpById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                followUpService.getFollowUpById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<FollowUp> updateFollowUp(
            @PathVariable Long id,
            @RequestBody FollowUp followUp
    ) {

        return ResponseEntity.ok(
                followUpService.updateFollowUp(id, followUp)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFollowUp(
            @PathVariable Long id
    ) {

        followUpService.deleteFollowUp(id);

        return ResponseEntity.ok(
                "FollowUp Deleted Successfully"
        );
    }
}
