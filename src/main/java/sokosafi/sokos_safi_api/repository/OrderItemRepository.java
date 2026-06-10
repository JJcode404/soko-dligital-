package sokosafi.sokos_safi_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sokosafi.sokos_safi_api.model.entity.Order;
import sokosafi.sokos_safi_api.model.entity.OrderItem;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findAllByOrder(Order order);
}
