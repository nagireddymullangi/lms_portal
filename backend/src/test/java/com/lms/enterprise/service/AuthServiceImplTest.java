package com.lms.enterprise.service;

import com.lms.enterprise.dto.AuthDtos.*;
import com.lms.enterprise.entity.Organization;
import com.lms.enterprise.entity.RefreshToken;
import com.lms.enterprise.entity.Role;
import com.lms.enterprise.entity.User;
import com.lms.enterprise.exception.DuplicateResourceException;
import com.lms.enterprise.repository.OrganizationRepository;
import com.lms.enterprise.repository.RefreshTokenRepository;
import com.lms.enterprise.repository.RoleRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.security.JwtTokenProvider;
import com.lms.enterprise.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock private AuthenticationManager authenticationManager;
    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private OrganizationRepository organizationRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void register_ShouldThrowDuplicateResource_WhenEmailExists() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("existing@lms.com");
        when(userRepository.existsByEmail("existing@lms.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_ShouldCreateUserAndIssueTokens() {
        RegisterRequest req = new RegisterRequest();
        req.setFirstName("Jane");
        req.setLastName("Doe");
        req.setEmail("jane@lms.com");
        req.setPassword("Secure@123");
        req.setOrganizationId(1L);

        Organization org = Organization.builder().tenantCode("ACME").name("Acme").contactEmail("a@a.com").build();
        org.setId(1L);
        Role role = Role.builder().name("LEARNER").build();

        when(userRepository.existsByEmail("jane@lms.com")).thenReturn(false);
        when(organizationRepository.findById(1L)).thenReturn(Optional.of(org));
        when(roleRepository.findByName("LEARNER")).thenReturn(Optional.of(role));
        when(passwordEncoder.encode("Secure@123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });
        when(jwtTokenProvider.generateAccessToken(any())).thenReturn("jwt-access-token");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse res = authService.register(req);

        assertNotNull(res);
        assertEquals("jwt-access-token", res.getAccessToken());
        assertEquals("jane@lms.com", res.getEmail());
        assertEquals(Set.of("LEARNER"), res.getRoles());
    }
}
