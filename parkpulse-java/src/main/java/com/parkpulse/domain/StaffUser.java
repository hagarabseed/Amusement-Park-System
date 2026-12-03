package com.parkpulse.domain;

import java.math.BigDecimal;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class StaffUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "full_name", nullable = false) private String fullName;
    @Column(nullable = false, unique = true) private String email;
    @Column(name = "password_hash", nullable = false) private String passwordHash;
    @Column(nullable = false) private String phone;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Role role;
    @Column(name = "assigned_station", nullable = false) private String assignedStation;
    @Enumerated(EnumType.STRING) @Column(name = "duty_status", nullable = false) private DutyStatus dutyStatus = DutyStatus.ON_DUTY;
    @Column(nullable = false) private BigDecimal salary;

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public void setFullName(String v) { this.fullName = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String v) { this.passwordHash = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public Role getRole() { return role; }
    public void setRole(Role v) { this.role = v; }
    public String getAssignedStation() { return assignedStation; }
    public void setAssignedStation(String v) { this.assignedStation = v; }
    public DutyStatus getDutyStatus() { return dutyStatus; }
    public void setDutyStatus(DutyStatus v) { this.dutyStatus = v; }
    public BigDecimal getSalary() { return salary; }
    public void setSalary(BigDecimal v) { this.salary = v; }
}
