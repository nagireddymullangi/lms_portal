package com.lms.enterprise.config;

import com.lms.enterprise.entity.*;
import com.lms.enterprise.entity.enums.LmsEnums.*;
import com.lms.enterprise.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Slf4j
@Component
@Profile("local")
@RequiredArgsConstructor
public class DemoDataSeeder implements CommandLineRunner {

    private final OrganizationRepository organizationRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CourseCategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final SkillMatrixRepository skillMatrixRepository;
    private final CompanyRepository companyRepository;
    private final JobOpeningRepository jobOpeningRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (organizationRepository.count() > 0) {
            return;
        }

        Organization org = organizationRepository.save(Organization.builder()
                .tenantCode("ACME-ENT")
                .name("Acme Global Enterprise")
                .orgType(OrgType.ENTERPRISE)
                .subscriptionPlan(SubscriptionPlan.ENTERPRISE)
                .subscriptionStatus(SubscriptionStatus.ACTIVE)
                .contactEmail("admin@acme-lms.com")
                .build());

        Role superAdminRole = roleRepository.save(Role.builder().name("SUPER_ADMIN").description("Super Admin").build());
        Role orgAdminRole = roleRepository.save(Role.builder().name("ORG_ADMIN").description("Org Admin").build());
        Role trainerRole = roleRepository.save(Role.builder().name("TRAINER").description("Trainer").build());
        Role learnerRole = roleRepository.save(Role.builder().name("LEARNER").description("Learner").build());
        Role hrRole = roleRepository.save(Role.builder().name("HR_MANAGER").description("HR Manager").build());

        String pwd = passwordEncoder.encode("Admin@123");

        userRepository.save(User.builder()
                .organization(org).employeeCode("EMP-0001").firstName("Elena").lastName("Vance")
                .email("superadmin@lms.com").passwordHash(pwd).department("Platform").designation("Chief Architect")
                .roles(Set.of(superAdminRole)).build());
        userRepository.save(User.builder()
                .organization(org).employeeCode("EMP-0002").firstName("Marcus").lastName("Chen")
                .email("orgadmin@lms.com").passwordHash(pwd).department("Engineering").designation("Director of L&D")
                .roles(Set.of(orgAdminRole)).build());
        User trainer = userRepository.save(User.builder()
                .organization(org).employeeCode("EMP-0003").firstName("Priya").lastName("Sharma")
                .email("trainer@lms.com").passwordHash(pwd).department("Engineering").designation("Principal Instructor")
                .roles(Set.of(trainerRole)).build());
        User learner = userRepository.save(User.builder()
                .organization(org).employeeCode("EMP-0004").studentCode("STU-2026-01")
                .firstName("Alex").lastName("Rivera").email("learner@lms.com").passwordHash(pwd)
                .department("Engineering").designation("Senior Software Engineer")
                .roles(Set.of(learnerRole)).build());
        userRepository.save(User.builder()
                .organization(org).employeeCode("EMP-0005").firstName("Sophia").lastName("Patel")
                .email("hr@lms.com").passwordHash(pwd).department("Human Resources").designation("HR Talent Lead")
                .roles(Set.of(hrRole)).build());

        CourseCategory catJava = categoryRepository.save(CourseCategory.builder()
                .organization(org).name("Full-Stack Java & React").slug("fullstack-java-react").build());
        CourseCategory catAi = categoryRepository.save(CourseCategory.builder()
                .organization(org).name("AI & Data Engineering").slug("ai-data").build());

        Course c1 = courseRepository.save(Course.builder()
                .organization(org).category(catJava).trainer(trainer)
                .courseCode("JAVA-SB3-101").courseName("Enterprise Spring Boot 3 & Microservices")
                .description("Build production REST APIs with Java 17, Spring Security JWT, JPA, and Docker.")
                .durationHours(40).level(CourseLevel.INTERMEDIATE).status(CourseStatus.PUBLISHED)
                .tags("Java 17,Spring Boot,JWT,Docker").price(new BigDecimal("299.00")).build());
        Course c2 = courseRepository.save(Course.builder()
                .organization(org).category(catAi).trainer(trainer)
                .courseCode("AI-ENG-201").courseName("Applied Generative AI & RAG Systems")
                .description("Design enterprise AI assistants using OpenAI-compatible APIs and RAG.")
                .durationHours(32).level(CourseLevel.ADVANCED).status(CourseStatus.PUBLISHED)
                .tags("AI,LLM,OpenAI,RAG").price(new BigDecimal("399.00")).build());

        enrollmentRepository.save(CourseEnrollment.builder()
                .organization(org).course(c1).learner(learner)
                .status(EnrollmentStatus.IN_PROGRESS).completionPercentage(new BigDecimal("65.00")).build());

        skillMatrixRepository.saveAll(List.of(
                SkillMatrix.builder().organization(org).user(learner).skillName("Java 17 & Spring Boot").category("BACKEND").currentLevel(4).requiredLevel(5).build(),
                SkillMatrix.builder().organization(org).user(learner).skillName("React 18 & Material UI").category("FRONTEND").currentLevel(3).requiredLevel(4).build(),
                SkillMatrix.builder().organization(org).user(learner).skillName("Docker & Kubernetes").category("DEVOPS").currentLevel(2).requiredLevel(5).build()
        ));

        Company comp = companyRepository.save(Company.builder()
                .organization(org).name("CloudScale Technologies").industry("Cloud Infrastructure")
                .location("San Francisco, CA").contactEmail("talent@cloudscale.example.com").build());
        jobOpeningRepository.save(JobOpening.builder()
                .organization(org).company(comp).title("Senior Java Spring Boot Engineer")
                .requiredSkills("Java 17,Spring Boot,Docker").location("Remote").salaryPackage("$150,000").positionsCount(5).build());

        log.info("DemoDataSeeder initialized local H2 database with sample LMS records.");
    }
}
