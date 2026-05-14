package com.enquiry_tracking_application.enquiry_tracking_application.dto;

import com.enquiry_tracking_application.enquiry_tracking_application.enums.Role;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {

    private String name;

    private String email;

    private String password;

    private Role role;
}