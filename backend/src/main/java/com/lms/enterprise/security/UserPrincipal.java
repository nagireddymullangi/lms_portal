package com.lms.enterprise.security;

import com.lms.enterprise.entity.User;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

@Getter
public class UserPrincipal implements UserDetails {

    private final Long id;
    private final Long organizationId;
    private final Long branchId;
    private final String email;
    private final String password;
    private final String fullName;
    private final boolean active;
    private final Set<String> roleNames;
    private final Collection<? extends GrantedAuthority> authorities;

    public UserPrincipal(User user) {
        this.id = user.getId();
        this.organizationId = user.getOrganization().getId();
        this.branchId = user.getBranch() != null ? user.getBranch().getId() : null;
        this.email = user.getEmail();
        this.password = user.getPasswordHash();
        this.fullName = user.getFirstName() + " " + user.getLastName();
        this.active = user.getStatus() == UserStatus.ACTIVE && !user.isDeleted();
        this.roleNames = new HashSet<>();

        Set<GrantedAuthority> auths = new HashSet<>();
        user.getRoles().forEach(role -> {
            this.roleNames.add(role.getName());
            auths.add(new SimpleGrantedAuthority("ROLE_" + role.getName()));
            role.getPermissions().forEach(p -> auths.add(new SimpleGrantedAuthority(p.getName())));
        });
        this.authorities = auths;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return active;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return active;
    }
}
