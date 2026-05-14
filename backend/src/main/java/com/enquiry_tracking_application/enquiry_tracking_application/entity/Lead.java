package com.enquiry_tracking_application.enquiry_tracking_application.entity;

import com.enquiry_tracking_application.enquiry_tracking_application.enums.LeadSource;
import com.enquiry_tracking_application.enquiry_tracking_application.enums.LeadStatus;
import com.enquiry_tracking_application.enquiry_tracking_application.enums.TravelType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "leads")
@Getter
@Setter
public class Lead {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String customerName;

    private String mobileNumber;

    private String email;

    private String destination;

    @Enumerated(EnumType.STRING)
    private TravelType travelType;

    private LocalDate travelDate;

    private Integer numberOfTravelers;

    private BigDecimal budget;

    @Enumerated(EnumType.STRING)
    private LeadSource leadSource;

    @ManyToOne
    @JoinColumn(name = "assigned_executive_id")
    private User assignedExecutive;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Enumerated(EnumType.STRING)
    private LeadStatus status;

    private BigDecimal bookingAmount;

    @Column(columnDefinition = "TEXT")
    private String failureReason;

    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();
}
