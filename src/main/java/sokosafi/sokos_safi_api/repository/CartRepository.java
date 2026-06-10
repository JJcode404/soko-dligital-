package sokosafi.sokos_safi_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sokosafi.sokos_safi_api.model.entity.Cart;
import java.util.Optional;

import sokosafi.sokos_safi_api.model.entity.User;

public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByCustomer(User customer);
}
