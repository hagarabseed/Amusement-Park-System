package com.parkpulse.config;

import java.math.BigDecimal;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.parkpulse.domain.Role;
import com.parkpulse.domain.StaffUser;
import com.parkpulse.repository.StaffUserRepository;

/**
 * Demo staff accounts, created only when app.demo.seed-staff=true (dev/test profiles) and only if the table is empty.
 * The old project re-hashed every user's password to "Pass@1234" on EVERY startup, in every environment.
 */
@Component
@ConditionalOnProperty(name = "app.demo.seed-staff", havingValue = "true")
public class DemoDataSeeder implements ApplicationRunner {
    static final String DEMO_PASSWORD = "Pass@1234";

    private final StaffUserRepository repo;
    private final PasswordEncoder encoder;

    public DemoDataSeeder(StaffUserRepository repo, PasswordEncoder encoder) {
        this.repo = repo;
        this.encoder = encoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (repo.count() > 0) return;
        create("Omar Ali", "omar.manager@parkpulse.com", "01133333333", Role.MANAGER, "Command Center", "10000.00");
        create("Khaled Nabil", "khaled.cashier@parkpulse.com", "01555555555", Role.CASHIER, "Main Gate POS #1", "5000.00");
        create("Ahmed Hassan", "ahmed.operator@parkpulse.com", "01222222222", Role.RIDE_OPERATOR, "Thunder Coaster", "6000.00");
    }

    private void create(String name, String email, String phone, Role role, String station, String salary) {
        StaffUser u = new StaffUser();
        u.setFullName(name);
        u.setEmail(email);
        u.setPhone(phone);
        u.setRole(role);
        u.setAssignedStation(station);
        u.setSalary(new BigDecimal(salary));
        u.setPasswordHash(encoder.encode(DEMO_PASSWORD));
        repo.save(u);
    }
}
