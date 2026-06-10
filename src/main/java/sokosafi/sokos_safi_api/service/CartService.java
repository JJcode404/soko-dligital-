package sokosafi.sokos_safi_api.service;

import sokosafi.sokos_safi_api.dto.CartResponseDto;
import sokosafi.sokos_safi_api.model.entity.User;

public interface CartService {
    void addToCart(User user, Long productId, int quantity);
    CartResponseDto getCart(User user);
    CartResponseDto updateCartItemQuantity(User user, Long itemId, int quantity);
    void removeCartItem(User user, Long itemId);
}
