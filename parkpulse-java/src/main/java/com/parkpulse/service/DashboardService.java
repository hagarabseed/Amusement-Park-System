package com.parkpulse.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.parkpulse.domain.AuditLog;
import com.parkpulse.domain.DutyStatus;
import com.parkpulse.domain.Role;
import com.parkpulse.domain.StaffUser;
import com.parkpulse.domain.TransactionType;
import com.parkpulse.dto.Dtos.AuditLogResponse;
import com.parkpulse.dto.Dtos.PersonalDashboardResponse;
import com.parkpulse.exception.ResourceNotFoundException;
import com.parkpulse.repository.AuditLogRepository;
import com.parkpulse.repository.CustomerRepository;
import com.parkpulse.repository.ParkTransactionRepository;
import com.parkpulse.repository.RideRepository;
import com.parkpulse.repository.StaffUserRepository;

@Service
public class DashboardService {
    private final StaffUserRepository staffRepo;
    private final CustomerRepository customerRepo;
    private final RideRepository rideRepo;
    private final ParkTransactionRepository txRepo;
    private final AuditLogRepository auditRepo;

    public DashboardService(StaffUserRepository staffRepo, CustomerRepository customerRepo, RideRepository rideRepo,
                            ParkTransactionRepository txRepo, AuditLogRepository auditRepo) {
        this.staffRepo = staffRepo;
        this.customerRepo = customerRepo;
        this.rideRepo = rideRepo;
        this.txRepo = txRepo;
        this.auditRepo = auditRepo;
    }

    @Transactional(readOnly = true)
    public PersonalDashboardResponse forUser(String email) {
        StaffUser u = staffRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        long operational = rideRepo.countByNeedMaintenanceFalse();
        long totalRides = rideRepo.count();
        Role role = u.getRole();

        BigDecimal ticket = null, food = null, topups = null, total = null;
        Long customers = null, myTx = null, onDuty = null;
        List<AuditLog> logs;

        if (role == Role.MANAGER) {
            ticket = txRepo.sumNetByType(TransactionType.TICKET);
            food = txRepo.sumNetByType(TransactionType.FOOD);
            topups = txRepo.sumNetByType(TransactionType.TOPUP);
            total = ticket.add(food);
            customers = customerRepo.count();
            onDuty = staffRepo.countByDutyStatus(DutyStatus.ON_DUTY);
            logs = auditRepo.findTop20ByOrderByCreatedAtDesc();
        } else {
            logs = auditRepo.findTop20ByActorEmailOrderByCreatedAtDesc(u.getEmail());
            if (role == Role.CASHIER) {
                customers = customerRepo.count();
                myTx = txRepo.countByStaffEmailIgnoreCase(u.getEmail());
            }
        }

        return new PersonalDashboardResponse(u.getId(), u.getFullName(), u.getEmail(), role, u.getAssignedStation(),
                u.getDutyStatus(), total, ticket, food, topups, customers, myTx, operational, totalRides, onDuty,
                logs.stream().map(AuditLogResponse::from).toList());
    }
}
