package com.agristore.config;

import com.agristore.domain.entity.*;
import com.agristore.domain.enums.RoleType;
import com.agristore.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Slf4j
@Configuration
@RequiredArgsConstructor
@Profile({"dev", "local"})
public class DataSeeder {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final ServiceablePincodeRepository pincodeRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seedData() {
        return args -> {
            if (userRepository.count() > 0) {
                log.info("Database already seeded, skipping");
                return;
            }

            log.info("Seeding development data...");

            User admin = userRepository.save(User.builder()
                    .email("admin@agristore.in")
                    .password(passwordEncoder.encode("Admin@123"))
                    .fullName("AgriStore Admin")
                    .phone("9876543210")
                    .phoneVerified(true)
                    .roles(Set.of(RoleType.ROLE_ADMIN))
                    .build());

            User customer = userRepository.save(User.builder()
                    .email("customer@agristore.in")
                    .password(passwordEncoder.encode("Customer@123"))
                    .fullName("Demo Customer")
                    .phone("9876543211")
                    .phoneVerified(true)
                    .roles(Set.of(RoleType.ROLE_CUSTOMER))
                    .build());

            User deliveryBoy = userRepository.save(User.builder()
                    .email("delivery@agristore.in")
                    .password(passwordEncoder.encode("Delivery@123"))
                    .fullName("Raju Delivery")
                    .phone("9876543212")
                    .phoneVerified(true)
                    .roles(Set.of(RoleType.ROLE_DELIVERY_BOY))
                    .build());

            Category pesticides = categoryRepository.save(Category.builder()
                    .slug("pesticides")
                    .nameEn("Pesticides")
                    .nameHi("कीटनाशक")
                    .nameMr("कीटकनाशके")
                    .descriptionEn("Crop protection solutions")
                    .sortOrder(1)
                    .build());

            Category fertilizers = categoryRepository.save(Category.builder()
                    .slug("fertilizers")
                    .nameEn("Fertilizers")
                    .nameHi("उर्वरक")
                    .nameMr("खते")
                    .descriptionEn("Nutrient supplements for crops")
                    .sortOrder(2)
                    .build());

            Category seeds = categoryRepository.save(Category.builder()
                    .slug("seeds")
                    .nameEn("Seeds")
                    .nameHi("बीज")
                    .nameMr("बियाणे")
                    .descriptionEn("High-yield quality seeds")
                    .sortOrder(3)
                    .build());

            Product neemOil = productRepository.save(Product.builder()
                    .slug("organic-neem-oil")
                    .nameEn("Organic Neem Oil")
                    .nameHi("जैविक नीम तेल")
                    .nameMr("सेंद्रिय कडुलिंब तेल")
                    .descriptionEn("100% organic neem oil for pest control")
                    .brand("AgriPure")
                    .category(pesticides)
                    .featured(true)
                    .build());

            List.of(
                    variant("NEEM-10ML", "10 ml", "49.00", "59.00", 500),
                    variant("NEEM-20ML", "20 ml", "89.00", "99.00", 300),
                    variant("NEEM-50ML", "50 ml", "199.00", "229.00", 200),
                    variant("NEEM-100ML", "100 ml", "349.00", "399.00", 150)
            ).forEach(v -> {
                v.setProduct(neemOil);
                variantRepository.save(v);
            });

            Product urea = productRepository.save(Product.builder()
                    .slug("premium-urea")
                    .nameEn("Premium Urea Fertilizer")
                    .nameHi("प्रीमियम यूरिया उर्वरक")
                    .nameMr("प्रीमियम युरिया खत")
                    .descriptionEn("High nitrogen fertilizer for healthy crop growth")
                    .brand("GrowMax")
                    .category(fertilizers)
                    .featured(true)
                    .build());

            List.of(
                    variant("UREA-1KG", "1 kg", "45.00", "50.00", 1000),
                    variant("UREA-5KG", "5 kg", "199.00", "220.00", 500),
                    variant("UREA-10KG", "10 kg", "379.00", "420.00", 250)
            ).forEach(v -> {
                v.setProduct(urea);
                variantRepository.save(v);
            });

            pincodeRepository.saveAll(List.of(
                    pincode("411001", "Pune", "Maharashtra", "30.00", 2),
                    pincode("411002", "Pune", "Maharashtra", "30.00", 2),
                    pincode("400001", "Mumbai", "Maharashtra", "50.00", 3),
                    pincode("110001", "New Delhi", "Delhi", "60.00", 4)
            ));

            log.info("Seeded users: admin={}, customer={}, delivery={}",
                    admin.getEmail(), customer.getEmail(), deliveryBoy.getEmail());
        };
    }

    private ProductVariant variant(String sku, String label, String price, String mrp, int stock) {
        return ProductVariant.builder()
                .sku(sku)
                .label(label)
                .price(new BigDecimal(price))
                .mrp(new BigDecimal(mrp))
                .stockQuantity(stock)
                .lowStockThreshold(10)
                .imageUrls(List.of("https://placehold.co/400x400/22c55e/ffffff?text=" + sku))
                .build();
    }

    private ServiceablePincode pincode(String pincode, String city, String state,
                                       String charge, int days) {
        return ServiceablePincode.builder()
                .pincode(pincode)
                .city(city)
                .state(state)
                .deliveryCharge(new BigDecimal(charge))
                .estimatedDeliveryDays(days)
                .build();
    }
}
