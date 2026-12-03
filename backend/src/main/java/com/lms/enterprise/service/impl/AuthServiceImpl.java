package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.AuthDtos.*;
import com.lms.enterprise.entity.Organization;
import com.lms.enterprise.entity.RefreshToken;
import com.lms.enterprise.entity.Role;
import com.lms.enterprise.entity.User;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import com.lms.enterprise.exception.BadRequestException;
import com.lms.enterprise.exception.DuplicateResourceException;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.exception.UnauthorizedException;
import com.lms.enterprise.repository.OrganizationRepository;
import com.lms.enterprise.repository.RefreshTokenRepository;
import com.lms.enterprise.repository.RoleRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.security.JwtTokenProvider;
import com.lms.enterprise.security.UserPrincipal;
import com.lms.enterprise.service.AuthService;
import com.lms.enterprise.util.Auditable;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final OrganizationRepository organizationRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    @Value("${lms.jwt.refresh-token-expiration-ms:604800000}")
    private long refreshExpirationMs;

    @Override
    @Transactional
    @Auditable(action = "USER_LOGIN", module = "AUTH")
    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();

        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(principal);
        RefreshToken refreshToken = createRefreshToken(user);

        Organization org = organizationRepository.findById(principal.getOrganizationId()).orElse(null);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .tokenType("Bearer")
                .userId(principal.getId())
                .organizationId(principal.getOrganizationId())
                .organizationName(org != null ? org.getName() : "Enterprise LMS")
                .businessVertical(org != null && org.getBusinessVertical() != null ? org.getBusinessVertical().name() : "IT_COMPANIES")
                .learnerLabel(org != null ? org.resolveLearnerLabel() : "Employee")
                .email(principal.getEmail())
                .fullName(principal.getFullName())
                .roles(principal.getRoleNames())
                .build();
    }

    @Override
    @Transactional
    @Auditable(action = "USER_REGISTER", module = "AUTH")
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered: " + request.getEmail());
        }

        Organization org = request.getOrganizationId() != null
                ? organizationRepository.findById(request.getOrganizationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Organization not found"))
                : organizationRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("No organization configured"));

        // Public self-registration is strictly restricted to LEARNER role to prevent privilege escalation
        String roleName = "LEARNER";
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName));

        User user = User.builder()
                .organization(org)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .mobile(request.getMobile())
                .employeeCode(request.getEmployeeCode())
                .studentCode(request.getStudentCode())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .status(UserStatus.ACTIVE)
                .roles(Set.of(role))
                .build();

        user = userRepository.save(user);
        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = jwtTokenProvider.generateAccessToken(principal);
        RefreshToken refreshToken = createRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .tokenType("Bearer")
                .userId(user.getId())
                .organizationId(org.getId())
                .organizationName(org.getName())
                .businessVertical(org.getBusinessVertical() != null ? org.getBusinessVertical().name() : "IT_COMPANIES")
                .learnerLabel(org.resolveLearnerLabel())
                .email(user.getEmail())
                .fullName(principal.getFullName())
                .roles(principal.getRoleNames())
                .build();
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken token = refreshTokenRepository.findByTokenAndRevokedFalse(request.getRefreshToken())
                .orElseThrow(() -> new UnauthorizedException("Invalid or revoked refresh token"));

        if (token.getExpiryDate().isBefore(LocalDateTime.now())) {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
            throw new UnauthorizedException("Refresh token expired");
        }

        UserPrincipal principal = new UserPrincipal(token.getUser());
        Organization org = token.getUser().getOrganization();
        String newAccessToken = jwtTokenProvider.generateAccessToken(principal);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(token.getToken())
                .tokenType("Bearer")
                .userId(principal.getId())
                .organizationId(principal.getOrganizationId())
                .organizationName(org != null ? org.getName() : "Enterprise LMS")
                .businessVertical(org != null && org.getBusinessVertical() != null ? org.getBusinessVertical().name() : "IT_COMPANIES")
                .learnerLabel(org != null ? org.resolveLearnerLabel() : "Employee")
                .email(principal.getEmail())
                .fullName(principal.getFullName())
                .roles(principal.getRoleNames())
                .build();
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmailAndDeletedFalse(request.getEmail()).ifPresent(user -> {
            user.setResetToken(UUID.randomUUID().toString());
            user.setResetTokenExpiry(LocalDateTime.now().plusHours(2));
            userRepository.save(user);
        });
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token has expired");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    @Override
    @Transactional
    @Auditable(action = "CHANGE_PASSWORD", module = "AUTH")
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private RefreshToken createRefreshToken(User user) {
        return refreshTokenRepository.save(RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiryDate(LocalDateTime.now().plusSeconds(refreshExpirationMs / 1000))
                .revoked(false)
                .build());
    }
}
