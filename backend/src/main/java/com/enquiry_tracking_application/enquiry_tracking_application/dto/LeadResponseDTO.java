package com.enquiry_tracking_application.enquiry_tracking_application.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class LeadResponseDTO {

    private Long id;

    private String customerName;

    private String mobileNumber;

    private String email;

    private String destination;

    private String travelType;

    private LocalDate travelDate;

    private Integer numberOfTravelers;

    private BigDecimal budget;

    private String leadSource;

    private String assignedExecutive;

    private String notes;

    private String status;

    private BigDecimal bookingAmount;

    private String failureReason;

    private LocalDateTime createdAt;
}