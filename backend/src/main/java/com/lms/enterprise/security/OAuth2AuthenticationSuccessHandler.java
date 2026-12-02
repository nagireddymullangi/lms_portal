package com.lms.enterprise.security;

import com.lms.enterprise.entity.Organization;
import com.lms.enterprise.entity.Role;
import com.lms.enterprise.entity.User;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import com.lms.enterprise.repository.OrganizationRepository;
import com.lms.enterprise.repository.RoleRepository;
import com.lms.enterprise.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final OrganizationRepository organizationRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    @Value("${lms.app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String firstName = oAuth2User.getAttribute("given_name") != null ? oAuth2User.getAttribute("given_name") : "OAuth";
        String lastName = oAuth2User.getAttribute("family_name") != null ? oAuth2User.getAttribute("family_name") : "User";

        User user = userRepository.findByEmailAndDeletedFalse(email).orElseGet(() -> {
            Organization defaultOrg = organizationRepository.findAll().stream().findFirst().orElseThrow();
            Role learnerRole = roleRepository.findByName("LEARNER").orElseThrow();
            return userRepository.save(User.builder()
                    .organization(defaultOrg)
                    .firstName(firstName)
                    .lastName(lastName)
                    .email(email)
                    .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .oauthProvider("GOOGLE")
                    .status(UserStatus.ACTIVE)
                    .roles(Set.of(learnerRole))
                    .build());
        });

        String token = jwtTokenProvider.generateAccessToken(new UserPrincipal(user));
        getRedirectStrategy().sendRedirect(request, response, frontendUrl + "/oauth2/callback?token=" + token);
    }
}
