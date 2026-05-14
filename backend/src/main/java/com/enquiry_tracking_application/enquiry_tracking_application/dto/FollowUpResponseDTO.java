package com.enquiry_tracking_application.enquiry_tracking_application.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class FollowUpResponseDTO {

    private Long id;

    private Long leadId;

    private String leadName;

    private String followUpType;

    private LocalDateTime followUpDate;

    private String discussionNotes;

    private String customerResponse;

    private String nextAction;

    private LocalDateTime nextFollowUp;

    private Boolean reminderSent;
}