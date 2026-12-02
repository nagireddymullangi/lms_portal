package com.lms.enterprise.config;

import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.hibernate6.Hibernate6Module;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AppConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jacksonHibernateCustomizer() {
        return builder -> builder
                .modulesToInstall(new Hibernate6Module())
                .featuresToDisable(SerializationFeature.FAIL_ON_EMPTY_BEANS);
    }
}