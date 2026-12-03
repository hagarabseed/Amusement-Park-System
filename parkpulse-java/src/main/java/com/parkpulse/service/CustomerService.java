package com.parkpulse.service;

import java.math.BigDecimal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.parkpulse.core.PricingRules;
import com.parkpulse.domain.Customer;
import com.parkpulse.domain.ParkTransaction;
import com.parkpulse.domain.PaymentMethod;
import com.parkpulse.domain.TransactionType;
import com.parkpulse.dto.Dtos.CreateCustomerRequest;
import com.parkpulse.dto.Dtos.CustomerResponse;
import com.parkpulse.exception.BusinessRuleException;
import com.parkpulse.exception.ResourceNotFoundException;
import com.parkpulse.repository.CustomerRepository;
import com.parkpulse.repository.ParkTransactionRepository;

@Service
public class CustomerService {
    private static final int WELCOME_LOYALTY_POINTS = 10;

    private final CustomerRepository customerRepository;
    private final ParkTransactionRepository txRepository;
    private final AuditService auditService;

    public CustomerService(CustomerRepository customerRepository, ParkTransactionRepository txRepository,
                           AuditService auditService) {
        this.customerRepository = customerRepository;
        this.txRepository = txRepository;
        this.auditService = auditService;
    }

    @Transactional
    public CustomerResponse registerCustomer(CreateCustomerRequest req) {
        String email = req.email().trim().toLowerCase();
        String phone = req.phone().trim();
        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("Email is already registered: " + req.email());
        }
        if (customerRepository.existsByPhone(phone)) {
            throw new BusinessRuleException("Phone number is already registered: " + req.phone());
        }

        BigDecimal deposit = PricingRules.money(req.initialDeposit());
        Customer c = new Customer();
        c.setFullName(req.fullName().trim());
        c.setEmail(email);
        c.setPhone(phone);
        c.setWristbandBalance(deposit);
        c.setLoyaltyPoints(WELCOME_LOYALTY_POINTS);
        Customer saved = customerRepository.save(c);

        // The initial cash deposit is a real wallet load: record it so cash reconciliation matches.
        if (deposit.signum() > 0) {
            ParkTransaction tx = new ParkTransaction();
            tx.setCustomer(saved);
            tx.setStaffEmail(Actor.email());
            tx.setTxType(TransactionType.TOPUP);
            tx.setPaymentMethod(PaymentMethod.CASH);
            tx.setGrossAmount(deposit);
            tx.setDiscountAmount(BigDecimal.ZERO);
            tx.setNetAmount(deposit);
            tx.setPointsEarned(0);
            txRepository.save(tx);
        }

        auditService.record("CUSTOMER_REGISTERED", "CUSTOMER", String.valueOf(saved.getId()),
                "Registered " + saved.getFullName() + " with deposit $" + deposit);
        return CustomerResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public Page<CustomerResponse> searchCustomers(String query, Pageable pageable) {
        if (query == null || query.isBlank()) {
            return customerRepository.findAll(pageable).map(CustomerResponse::from);
        }
        String q = query.trim();
        return customerRepository
                .findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrPhoneContaining(q, q, q, pageable)
                .map(CustomerResponse::from);
    }

    @Transactional(readOnly = true)
    public Customer getCustomerEntity(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
    }
}
