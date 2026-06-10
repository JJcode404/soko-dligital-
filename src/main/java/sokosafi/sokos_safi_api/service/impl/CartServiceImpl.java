package sokosafi.sokos_safi_api.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sokosafi.sokos_safi_api.dto.CartItemResponseDto;
import sokosafi.sokos_safi_api.dto.CartResponseDto;
import sokosafi.sokos_safi_api.exception.ResourceNotFoundException;
import sokosafi.sokos_safi_api.model.entity.*;
import sokosafi.sokos_safi_api.repository.*;
import sokosafi.sokos_safi_api.service.CartService;

import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    @Override
    @Transactional
    public void addToCart(User user, Long productId, int quantity) {
        if (user == null) {
            throw new IllegalArgumentException("User is required");
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        Cart cart = cartRepository.findByCustomer(user)
                .orElseGet(() -> cartRepository.save(Cart.builder().customer(user).build()));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        CartItem item = cartItemRepository.findByCartAndProduct(cart, product)
                .orElseGet(() -> CartItem.builder().cart(cart).product(product).quantity(0).build());

        item.setQuantity(item.getQuantity() + quantity);
        cartItemRepository.save(item);
    }

    @Override
    @Transactional(readOnly = true)
    public CartResponseDto getCart(User user) {
        if (user == null) {
            throw new IllegalArgumentException("User is required");
        }

        return cartRepository.findByCustomer(user)
                .map(this::buildCartResponse)
                .orElseGet(() -> CartResponseDto.builder()
                        .customerId(user.getId())
                        .totalQuantity(0)
                        .totalAmount(0.0)
                        .items(List.of())
                        .build());
    }

    @Override
    @Transactional
    public CartResponseDto updateCartItemQuantity(User user, Long itemId, int quantity) {
        if (user == null) {
            throw new IllegalArgumentException("User is required");
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        Cart cart = getRequiredCart(user);
        CartItem item = getRequiredCartItem(cart, itemId);
        item.setQuantity(quantity);
        cartItemRepository.save(item);

        return buildCartResponse(cart);
    }

    @Override
    @Transactional
    public void removeCartItem(User user, Long itemId) {
        if (user == null) {
            throw new IllegalArgumentException("User is required");
        }

        Cart cart = getRequiredCart(user);
        CartItem item = getRequiredCartItem(cart, itemId);
        cartItemRepository.delete(item);
    }

    private Cart getRequiredCart(User user) {
        return cartRepository.findByCustomer(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
    }

    private CartItem getRequiredCartItem(Cart cart, Long itemId) {
        return cartItemRepository.findByIdAndCart(itemId, cart)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
    }

    private CartResponseDto buildCartResponse(Cart cart) {
        List<CartItemResponseDto> items = cartItemRepository.findAllByCart(cart).stream()
                .map(this::mapCartItem)
                .toList();

        int totalQuantity = items.stream()
                .mapToInt(CartItemResponseDto::getQuantity)
                .sum();

        double totalAmount = items.stream()
                .mapToDouble(CartItemResponseDto::getSubtotal)
                .sum();

        return CartResponseDto.builder()
                .id(cart.getId())
                .customerId(cart.getCustomer().getId())
                .createdAt(cart.getCreatedAt() == null ? null : cart.getCreatedAt().format(FORMATTER))
                .totalQuantity(totalQuantity)
                .totalAmount(totalAmount)
                .items(items)
                .build();
    }

    private CartItemResponseDto mapCartItem(CartItem item) {
        double unitPrice = item.getProduct().getPrice() == null ? 0.0 : item.getProduct().getPrice();
        int quantity = item.getQuantity() == null ? 0 : item.getQuantity();

        return CartItemResponseDto.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .imageUrl(item.getProduct().getImageUrl())
                .unitPrice(unitPrice)
                .quantity(quantity)
                .subtotal(unitPrice * quantity)
                .build();
    }
}
