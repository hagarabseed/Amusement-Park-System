package com.parkpulse.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.parkpulse.domain.Ride;
import com.parkpulse.dto.Dtos.CreateRideRequest;
import com.parkpulse.dto.Dtos.RideResponse;
import com.parkpulse.exception.BusinessRuleException;
import com.parkpulse.exception.ResourceNotFoundException;
import com.parkpulse.repository.RideRepository;

@Service
public class RideService {
    private final RideRepository rideRepository;
    private final AuditService auditService;

    public RideService(RideRepository rideRepository, AuditService auditService) {
        this.rideRepository = rideRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<RideResponse> listRides(String search) {
        List<Ride> rides = (search == null || search.isBlank())
                ? rideRepository.findAll()
                : rideRepository.findByNameContainingIgnoreCase(search.trim());
        return rides.stream().map(RideResponse::from).toList();
    }

    @Transactional
    public RideResponse createRide(CreateRideRequest req) {
        if (rideRepository.existsByNameIgnoreCase(req.name().trim())) {
            throw new BusinessRuleException("Ride already exists: " + req.name());
        }
        Ride ride = new Ride();
        ride.setName(req.name().trim());
        ride.setCategory(req.category());
        ride.setCapacity(req.capacity());
        ride.setMinAge(req.minAge());
        ride.setMinHeightM(req.minHeightM());
        ride.setSpecificDetails(req.specificDetails());
        Ride saved = rideRepository.save(ride);
        auditService.record("RIDE_CREATED", "RIDE", String.valueOf(saved.getId()), "Added ride " + saved.getName());
        return RideResponse.from(saved);
    }

    @Transactional
    public RideResponse toggleMaintenance(Long rideId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found: " + rideId));
        ride.setNeedMaintenance(!ride.isNeedMaintenance());
        auditService.record("RIDE_MAINTENANCE_TOGGLED", "RIDE", String.valueOf(ride.getId()),
                ride.getName() + " maintenance=" + ride.isNeedMaintenance());
        return RideResponse.from(ride);
    }
}
