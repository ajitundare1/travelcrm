package com.enquiry_tracking_application.enquiry_tracking_application.dto;

import com.enquiry_tracking_application.enquiry_tracking_application.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponse {

    private String token;

    private User user;
}