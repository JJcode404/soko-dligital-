package sokosafi.sokos_safi_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sokosafi.sokos_safi_api.model.entity.Order;
import sokosafi.sokos_safi_api.model.entity.User;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findAllByCustomerOrderByCreatedAtDesc(User customer);
    Optional<Order> findByIdAndCustomer(Long id, User customer);
}
