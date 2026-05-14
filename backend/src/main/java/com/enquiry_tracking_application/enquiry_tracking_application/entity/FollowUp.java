package com.enquiry_tracking_application.enquiry_tracking_application.entity;

import com.enquiry_tracking_application.enquiry_tracking_application.enums.FollowUpType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "follow_ups")
@Getter
@Setter
public class FollowUp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "lead_id")
    private Lead lead;

    private LocalDateTime followUpDate;

    @Enumerated(EnumType.STRING)
    private FollowUpType followUpType;

    @Column(columnDefinition = "TEXT")
    private String discussionNotes;

    @Column(columnDefinition = "TEXT")
    private String customerResponse;

    @Column(columnDefinition = "TEXT")
    private String nextAction;

    private LocalDateTime nextFollowUp;

    private Boolean reminderSent = false;

    private LocalDateTime createdAt = LocalDateTime.now();
}
