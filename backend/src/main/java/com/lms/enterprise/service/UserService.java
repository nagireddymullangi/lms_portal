package com.lms.enterprise.service;

import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.dto.UserDtos.*;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import org.springframework.data.domain.Pageable;

public interface UserService {
    UserResponse createUser(UserRequest request);
    UserResponse updateUser(Long id, UserRequest request);
    UserResponse getUserById(Long id);
    PagedResponse<UserResponse> searchUsers(Long orgId, UserStatus status, String search, Pageable pageable);
    void deleteUser(Long id);
    UserResponse setUserStatus(Long id, UserStatus status);
}
