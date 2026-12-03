package com.parkpulse.service;

import org.springframework.stereotype.Service;

import com.parkpulse.domain.AuditLog;
import com.parkpulse.repository.AuditLogRepository;

@Service
public class AuditService {
    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void record(String action, String entityType, String entityId, String details) {
        auditLogRepository.save(new AuditLog(Actor.email(), action, entityType, entityId, details));
    }
}
