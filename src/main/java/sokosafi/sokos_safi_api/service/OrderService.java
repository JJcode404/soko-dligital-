package sokosafi.sokos_safi_api.service;

import sokosafi.sokos_safi_api.dto.OrderResponseDto;
import sokosafi.sokos_safi_api.model.entity.User;

import java.util.List;

public interface OrderService {
    OrderResponseDto checkout(User user);
    List<OrderResponseDto> listOrders(User user);
    OrderResponseDto getOrderById(User user, Long orderId);
}
