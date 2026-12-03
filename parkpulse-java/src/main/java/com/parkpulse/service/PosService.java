package com.parkpulse.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.parkpulse.core.PricingRules;
import com.parkpulse.domain.Customer;
import com.parkpulse.domain.FoodOrder;
import com.parkpulse.domain.MenuItem;
import com.parkpulse.domain.Offer;
import com.parkpulse.domain.ParkTransaction;
import com.parkpulse.domain.PassType;
import com.parkpulse.domain.PaymentMethod;
import com.parkpulse.domain.Ticket;
import com.parkpulse.domain.TransactionType;
import com.parkpulse.dto.Dtos.FoodCheckoutRequest;
import com.parkpulse.dto.Dtos.IssueTicketRequest;
import com.parkpulse.dto.Dtos.OrderLineRequest;
import com.parkpulse.dto.Dtos.QuoteResponse;
import com.parkpulse.dto.Dtos.TopUpRequest;
import com.parkpulse.dto.Dtos.TransactionResponse;
import com.parkpulse.exception.BusinessRuleException;
import com.parkpulse.exception.ResourceNotFoundException;
import com.parkpulse.repository.FoodOrderRepository;
import com.parkpulse.repository.MenuItemRepository;
import com.parkpulse.repository.OfferRepository;
import com.parkpulse.repository.ParkTransactionRepository;
import com.parkpulse.repository.TicketRepository;

/** Wristband top-up, ticketing and food-court POS. Every operation is one atomic transaction. */
@Service
public class PosService {
    private record CartLine(MenuItem item, int quantity) {}

    private final CustomerService customerService;
    private final OfferRepository offerRepository;
    private final MenuItemRepository menuItemRepository;
    private final ParkTransactionRepository txRepository;
    private final TicketRepository ticketRepository;
    private final FoodOrderRepository foodOrderRepository;
    private final AuditService auditService;

    public PosService(CustomerService customerService, OfferRepository offerRepository,
                      MenuItemRepository menuItemRepository, ParkTransactionRepository txRepository,
                      TicketRepository ticketRepository, FoodOrderRepository foodOrderRepository,
                      AuditService auditService) {
        this.customerService = customerService;
        this.offerRepository = offerRepository;
        this.menuItemRepository = menuItemRepository;
        this.txRepository = txRepository;
        this.ticketRepository = ticketRepository;
        this.foodOrderRepository = foodOrderRepository;
        this.auditService = auditService;
    }

    @Transactional
    public TransactionResponse topUpWristband(TopUpRequest req) {
        Customer customer = customerService.getCustomerEntity(req.customerId());
        BigDecimal amount = PricingRules.money(req.amount());
        customer.creditBalance(amount);

        int points = PricingRules.points(amount, PricingRules.TOPUP_POINTS_PER);
        customer.addLoyaltyPoints(points);

        ParkTransaction saved = txRepository.save(
                newTx(customer, null, TransactionType.TOPUP, PaymentMethod.CASH, amount, BigDecimal.ZERO, amount, points));
        auditService.record("WRISTBAND_TOPUP", "CUSTOMER", String.valueOf(customer.getId()),
                "Topped up $" + amount + " for " + customer.getFullName());
        return toResponse(saved, customer);
    }

    @Transactional(readOnly = true)
    public QuoteResponse quoteTicket(PassType passType, String promoCode) {
        BigDecimal gross = passType.getBasePrice();
        Offer offer = resolveOffer(promoCode);
        BigDecimal discount = discountFor(gross, offer);
        BigDecimal net = PricingRules.net(gross, discount);
        return new QuoteResponse(gross, discount, net,
                PricingRules.points(net, PricingRules.TICKET_POINTS_PER), offer == null ? null : offer.getCode());
    }

    @Transactional
    public TransactionResponse issueTicket(IssueTicketRequest req) {
        Customer customer = customerService.getCustomerEntity(req.customerId());
        BigDecimal gross = req.passType().getBasePrice();
        Offer offer = resolveOffer(req.promoCode());
        BigDecimal discount = discountFor(gross, offer);
        BigDecimal net = PricingRules.net(gross, discount);

        if (req.paymentMethod() == PaymentMethod.WRISTBAND) {
            customer.debitBalance(net);   // throws BusinessRuleException when funds are short
        }
        int points = PricingRules.points(net, PricingRules.TICKET_POINTS_PER);
        customer.addLoyaltyPoints(points);

        ParkTransaction tx = txRepository.save(
                newTx(customer, offer, TransactionType.TICKET, req.paymentMethod(), gross, discount, net, points));
        ticketRepository.save(new Ticket(customer, tx, req.passType(), net));

        auditService.record("TICKET_ISSUED", "TICKET", String.valueOf(tx.getId()),
                req.passType() + " issued to " + customer.getFullName() + " ($" + net + ")");
        return toResponse(tx, customer);
    }

    @Transactional
    public TransactionResponse checkoutFoodOrder(FoodCheckoutRequest req) {
        Customer customer = customerService.getCustomerEntity(req.customerId());

        BigDecimal gross = BigDecimal.ZERO;
        List<CartLine> lines = new ArrayList<>();
        for (OrderLineRequest line : req.items()) {
            MenuItem item = menuItemRepository.findById(line.menuItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found: " + line.menuItemId()));
            if (!item.isAvailable()) {
                throw new BusinessRuleException("Menu item is currently unavailable: " + item.getName());
            }
            gross = gross.add(item.getPrice().multiply(BigDecimal.valueOf(line.quantity())));
            lines.add(new CartLine(item, line.quantity()));
        }
        gross = PricingRules.money(gross);

        Offer offer = resolveOffer(req.promoCode());
        BigDecimal discount = discountFor(gross, offer);
        BigDecimal net = PricingRules.net(gross, discount);

        if (req.paymentMethod() == PaymentMethod.WRISTBAND) {
            customer.debitBalance(net);
        }
        int points = PricingRules.points(net, PricingRules.FOOD_POINTS_PER);
        customer.addLoyaltyPoints(points);

        ParkTransaction tx = txRepository.save(
                newTx(customer, offer, TransactionType.FOOD, req.paymentMethod(), gross, discount, net, points));

        FoodOrder order = new FoodOrder(customer, tx, net);
        for (CartLine l : lines) {
            order.addItem(l.item(), l.quantity(), l.item().getPrice());
        }
        foodOrderRepository.save(order);

        auditService.record("FOOD_ORDER_CHECKOUT", "FOOD_ORDER", String.valueOf(order.getId()),
                "Food checkout for " + customer.getFullName() + " ($" + net + ")");
        return toResponse(tx, customer);
    }

    private ParkTransaction newTx(Customer customer, Offer offer, TransactionType type, PaymentMethod method,
                                  BigDecimal gross, BigDecimal discount, BigDecimal net, int points) {
        ParkTransaction tx = new ParkTransaction();
        tx.setCustomer(customer);
        tx.setOffer(offer);
        tx.setStaffEmail(Actor.email());
        tx.setTxType(type);
        tx.setPaymentMethod(method);
        tx.setGrossAmount(gross);
        tx.setDiscountAmount(discount);
        tx.setNetAmount(net);
        tx.setPointsEarned(points);
        return tx;
    }

    private Offer resolveOffer(String promoCode) {
        if (promoCode == null || promoCode.isBlank()) {
            return null;
        }
        return offerRepository.findByCodeIgnoreCaseAndActiveTrue(promoCode.trim())
                .orElseThrow(() -> new BusinessRuleException("Invalid or inactive promo code: " + promoCode));
    }

    private BigDecimal discountFor(BigDecimal gross, Offer offer) {
        return offer == null ? BigDecimal.ZERO.setScale(2) : PricingRules.discount(gross, offer.getDiscountPercent());
    }

    private TransactionResponse toResponse(ParkTransaction tx, Customer c) {
        return new TransactionResponse(tx.getId(), c.getId(), c.getFullName(), tx.getTxType(), tx.getPaymentMethod(),
                tx.getGrossAmount(), tx.getDiscountAmount(), tx.getNetAmount(), tx.getPointsEarned(),
                c.getWristbandBalance(), c.getLoyaltyPoints(), tx.getCreatedAt());
    }
}
