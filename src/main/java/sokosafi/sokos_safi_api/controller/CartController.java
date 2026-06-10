package sokosafi.sokos_safi_api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import sokosafi.sokos_safi_api.dto.AddToCartRequest;
import sokosafi.sokos_safi_api.dto.CartResponseDto;
import sokosafi.sokos_safi_api.dto.UpdateCartItemRequest;
import sokosafi.sokos_safi_api.exception.ResourceNotFoundException;
import sokosafi.sokos_safi_api.model.entity.User;
import sokosafi.sokos_safi_api.repository.UserRepository;
import sokosafi.sokos_safi_api.service.CartService;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<CartResponseDto> getCart(Authentication authentication) {
        return ResponseEntity.ok(cartService.getCart(getAuthenticatedUser(authentication)));
    }

    @PostMapping("/items")
    public ResponseEntity<Map<String, String>> addToCart(@Valid @RequestBody AddToCartRequest request,
                                                         Authentication authentication) {
        cartService.addToCart(getAuthenticatedUser(authentication), request.getProductId(), request.getQuantity());

        return ResponseEntity.ok(Map.of("message", "Item added to cart"));
    }

    @PatchMapping("/items/{itemId}")
    public ResponseEntity<CartResponseDto> updateCartItem(@PathVariable Long itemId,
                                                          @Valid @RequestBody UpdateCartItemRequest request,
                                                          Authentication authentication) {
        return ResponseEntity.ok(
                cartService.updateCartItemQuantity(getAuthenticatedUser(authentication), itemId, request.getQuantity())
        );
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<Void> removeCartItem(@PathVariable Long itemId, Authentication authentication) {
        cartService.removeCartItem(getAuthenticatedUser(authentication), itemId);
        return ResponseEntity.noContent().build();
    }

    private User getAuthenticatedUser(Authentication authentication) {
        return userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
