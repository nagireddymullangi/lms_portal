package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.dto.UserDtos.*;
import com.lms.enterprise.entity.Organization;
import com.lms.enterprise.entity.Role;
import com.lms.enterprise.entity.User;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import com.lms.enterprise.exception.DuplicateResourceException;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.mapper.LmsMapper;
import com.lms.enterprise.repository.OrganizationRepository;
import com.lms.enterprise.repository.RoleRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.security.TenantContext;
import com.lms.enterprise.service.UserService;
import com.lms.enterprise.util.Auditable;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final LmsMapper mapper;

    @Override
    @Transactional
    @Auditable(action = "CREATE_USER", module = "USER")
    public UserResponse createUser(UserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already in use: " + request.getEmail());
        }
        Long orgId = request.getOrganizationId() != null ? request.getOrganizationId() : TenantContext.getOrganizationId();
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        Set<Role> roles = resolveRoles(request.getRoles());
        String rawPassword = request.getPassword() != null && !request.getPassword().isBlank()
                ? request.getPassword() : "Welcome@123";

        User user = User.builder()
                .organization(org)
                .employeeCode(request.getEmployeeCode())
                .studentCode(request.getStudentCode())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(rawPassword))
                .mobile(request.getMobile())
                .dob(request.getDob())
                .gender(request.getGender())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .joiningDate(request.getJoiningDate())
                .profilePhoto(request.getProfilePhoto())
                .status(UserStatus.ACTIVE)
                .roles(roles)
                .build();

        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    @Auditable(action = "UPDATE_USER", module = "USER")
    public UserResponse updateUser(Long id, UserRequest request) {
        User user = userRepository.findById(id)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setMobile(request.getMobile());
        user.setDob(request.getDob());
        user.setGender(request.getGender());
        user.setDepartment(request.getDepartment());
        user.setDesignation(request.getDesignation());
        user.setJoiningDate(request.getJoiningDate());
        user.setProfilePhoto(request.getProfilePhoto());
        if (request.getRoles() != null && !request.getRoles().isEmpty()) {
            user.setRoles(resolveRoles(request.getRoles()));
        }

        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        return mapper.toUserResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<UserResponse> searchUsers(Long orgId, UserStatus status, String search, Pageable pageable) {
        Long effectiveOrgId = orgId != null ? orgId : TenantContext.getOrganizationId();
        Page<UserResponse> page = userRepository.searchUsers(effectiveOrgId, status, search, pageable)
                .map(mapper::toUserResponse);
        return PagedResponse.from(page);
    }

    @Override
    @Transactional
    @Auditable(action = "DELETE_USER", module = "USER")
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setDeleted(true);
        user.setStatus(UserStatus.INACTIVE);
        userRepository.save(user);
    }

    @Override
    @Transactional
    @Auditable(action = "CHANGE_USER_STATUS", module = "USER")
    public UserResponse setUserStatus(Long id, UserStatus status) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setStatus(status);
        return mapper.toUserResponse(userRepository.save(user));
    }

    private Set<Role> resolveRoles(Set<String> roleNames) {
        Set<Role> roles = new HashSet<>();
        if (roleNames == null || roleNames.isEmpty()) {
            roles.add(roleRepository.findByName("LEARNER")
                    .orElseThrow(() -> new ResourceNotFoundException("Default role LEARNER not found")));
            return roles;
        }
        for (String name : roleNames) {
            roles.add(roleRepository.findByName(name.toUpperCase())
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + name)));
        }
        return roles;
    }
}
