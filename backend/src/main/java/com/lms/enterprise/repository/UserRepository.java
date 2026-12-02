package com.lms.enterprise.repository;

import com.lms.enterprise.entity.User;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailAndDeletedFalse(String email);
    Optional<User> findByResetToken(String resetToken);
    boolean existsByEmail(String email);

    @Query("""
        SELECT u FROM User u
        WHERE u.deleted = false
          AND (:orgId IS NULL OR u.organization.id = :orgId)
          AND (:status IS NULL OR u.status = :status)
          AND (:search IS NULL OR LOWER(u.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.employeeCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.studentCode) LIKE LOWER(CONCAT('%', :search, '%')))
    """)
    Page<User> searchUsers(@Param("orgId") Long orgId,
                           @Param("status") UserStatus status,
                           @Param("search") String search,
                           Pageable pageable);

    long countByOrganizationIdAndDeletedFalse(Long organizationId);
    long countByOrganizationIdAndStatusAndDeletedFalse(Long organizationId, UserStatus status);
}
