package com.parkpulse.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.parkpulse.domain.DutyStatus;
import com.parkpulse.domain.StaffUser;
import com.parkpulse.dto.Dtos.StaffResponse;
import com.parkpulse.exception.ResourceNotFoundException;
import com.parkpulse.repository.StaffUserRepository;

@Service
public class StaffService {
    private final StaffUserRepository staffUserRepository;
    private final AuditService auditService;

    public StaffService(StaffUserRepository staffUserRepository, AuditService auditService) {
        this.staffUserRepository = staffUserRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> listStaff() {
        return staffUserRepository.findAll().stream().map(StaffResponse::from).toList();
    }

    @Transactional
    public StaffResponse toggleShift(Long staffId) {
        StaffUser user = find(staffId);
        user.setDutyStatus(user.getDutyStatus() == DutyStatus.ON_DUTY ? DutyStatus.OFF_DUTY : DutyStatus.ON_DUTY);
        auditService.record("STAFF_SHIFT_UPDATED", "USER", String.valueOf(user.getId()),
                user.getFullName() + " is now " + user.getDutyStatus());
        return StaffResponse.from(user);
    }

    @Transactional
    public StaffResponse updateStation(Long staffId, String station) {
        StaffUser user = find(staffId);
        user.setAssignedStation(station.trim());
        auditService.record("STAFF_STATION_ASSIGNED", "USER", String.valueOf(user.getId()),
                user.getFullName() + " assigned to " + station.trim());
        return StaffResponse.from(user);
    }

    private StaffUser find(Long id) {
        return staffUserRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found: " + id));
    }
}
