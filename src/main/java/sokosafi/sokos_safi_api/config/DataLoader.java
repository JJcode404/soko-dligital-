package sokosafi.sokos_safi_api.config;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import sokosafi.sokos_safi_api.model.entity.Category;
import sokosafi.sokos_safi_api.model.entity.Product;
import sokosafi.sokos_safi_api.model.entity.User;
import sokosafi.sokos_safi_api.repository.CategoryRepository;
import sokosafi.sokos_safi_api.repository.ProductRepository;
import sokosafi.sokos_safi_api.repository.UserRepository;

import java.util.List;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Create users first so we can assign ownership
        if (userRepository.count() == 0) {
            User alice = User.builder().username("alice").email("alice@example.com").password(passwordEncoder.encode("secret123")).role(sokosafi.sokos_safi_api.model.entity.Role.VENDOR).build();
            User bob = User.builder().username("bob").email("bob@example.com").password(passwordEncoder.encode("hunter2")).role(sokosafi.sokos_safi_api.model.entity.Role.CUSTOMER).build();
            userRepository.saveAll(List.of(alice, bob));
        }

        // Create categories owned by alice (if not present)
        User alice = userRepository.findByUsername("alice").orElseThrow();
        if (categoryRepository.count() == 0) {
            Category cleaning = Category.builder().name("Cleaning").vendor(alice).build();
            Category personal = Category.builder().name("Personal Care").vendor(alice).build();
            Category electronics = Category.builder().name("Electronics").vendor(alice).build();
            categoryRepository.saveAll(List.of(cleaning, personal, electronics));
        }

        if (productRepository.count() == 0) {
                Category cleaning = categoryRepository.findByNameAndVendorId("Cleaning", alice.getId()).orElseThrow();
                Category personal = categoryRepository.findByNameAndVendorId("Personal Care", alice.getId()).orElseThrow();

                Product soap = Product.builder()
                    .name("Soap Bar")
                    .description("Handmade soap bar")
                    .stockQuantity(100)
                    .price(2.50)
                    .category(cleaning)
                    .vendor(alice)
                    .build();

                Product shampoo = Product.builder()
                    .name("Shampoo")
                    .description("Mobile-sized shampoo")
                    .stockQuantity(50)
                    .price(4.75)
                    .category(personal)
                    .vendor(alice)
                    .build();

                productRepository.saveAll(List.of(soap, shampoo));
        }
    }
}
