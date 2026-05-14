package com.enquiry_tracking_application.enquiry_tracking_application.service;

import com.enquiry_tracking_application.enquiry_tracking_application.dto.AuthResponse;
import com.enquiry_tracking_application.enquiry_tracking_application.dto.LoginRequest;
import com.enquiry_tracking_application.enquiry_tracking_application.dto.RegisterRequest;

public interface AuthService {

    String register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}