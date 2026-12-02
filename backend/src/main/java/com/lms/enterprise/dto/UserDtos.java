package com.lms.enterprise.dto;

import com.lms.enterprise.entity.enums.LmsEnums.Gender;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.Set;

public final class UserDtos {
    private UserDtos() {}

    @Data
    public static class UserRequest {
        @NotBlank private String firstName;
        @NotBlank private String lastName;
        @NotBlank @Email private String email;
        private String password;
        private String employeeCode;
        private String studentCode;
        private String mobile;
        private LocalDate dob;
        private Gender gender;
        private String department;
        private String designation;
        private LocalDate joiningDate;
        private String profilePhoto;
        private Long organizationId;
        private Long branchId;
        private Set<String> roles;
    }

    @Data
    @Builder
    public static class UserResponse {
        private Long id;
        private Long organizationId;
        private String organizationName;
        private Long branchId;
        private String employeeCode;
        private String studentCode;
        private String firstName;
        private String lastName;
        private String email;
        private String mobile;
        private LocalDate dob;
        private Gender gender;
        private String department;
        private String designation;
        private LocalDate joiningDate;
        private UserStatus status;
        private String profilePhoto;
        private Set<String> roles;
    }
}
