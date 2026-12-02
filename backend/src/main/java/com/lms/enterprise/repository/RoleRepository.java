package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Branch;
import com.lms.enterprise.entity.Department;
import com.lms.enterprise.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(String name);
}
