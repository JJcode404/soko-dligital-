package sokosafi.sokos_safi_api.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sokosafi.sokos_safi_api.dto.OrderItemResponseDto;
import sokosafi.sokos_safi_api.dto.OrderResponseDto;
import sokosafi.sokos_safi_api.exception.ResourceNotFoundException;
import sokosafi.sokos_safi_api.model.entity.Cart;
import sokosafi.sokos_safi_api.model.entity.CartItem;
import sokosafi.sokos_safi_api.model.entity.Order;
import sokosafi.sokos_safi_api.model.entity.OrderItem;
import sokosafi.sokos_safi_api.model.entity.Product;
import sokosafi.sokos_safi_api.model.entity.User;
import sokosafi.sokos_safi_api.repository.CartItemRepository;
import sokosafi.sokos_safi_api.repository.CartRepository;
import sokosafi.sokos_safi_api.repository.OrderItemRepository;
import sokosafi.sokos_safi_api.repository.OrderRepository;
import sokosafi.sokos_safi_api.repository.ProductRepository;
import sokosafi.sokos_safi_api.service.OrderService;

import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public OrderResponseDto checkout(User user) {
        if (user == null) {
            throw new IllegalArgumentException("User is required");
        }

        Cart cart = cartRepository.findByCustomer(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        List<CartItem> cartItems = cartItemRepository.findAllByCart(cart);
        if (cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        double totalAmount = 0.0;
        for (CartItem cartItem : cartItems) {
            Product product = productRepository.findById(cartItem.getProduct().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

            int quantity = cartItem.getQuantity() == null ? 0 : cartItem.getQuantity();
            int stockQuantity = product.getStockQuantity() == null ? 0 : product.getStockQuantity();
            double price = product.getPrice() == null ? 0.0 : product.getPrice();
            if (quantity <= 0) {
                throw new IllegalArgumentException("Cart item quantity must be greater than zero");
            }
            if (stockQuantity < quantity) {
                throw new IllegalArgumentException("Insufficient stock for product: " + product.getName());
            }

            totalAmount += price * quantity;
        }

        Order order = orderRepository.save(Order.builder()
                .customer(user)
                .totalAmount(totalAmount)
                .status("PENDING")
                .build());

        List<OrderItem> orderItems = cartItems.stream()
                .map(cartItem -> createOrderItem(order, cartItem))
                .toList();

        orderItemRepository.saveAll(orderItems);
        cartItemRepository.deleteAll(cartItems);
        cartRepository.delete(cart);

        return mapOrder(order, orderItems);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponseDto> listOrders(User user) {
        if (user == null) {
            throw new IllegalArgumentException("User is required");
        }

        return orderRepository.findAllByCustomerOrderByCreatedAtDesc(user).stream()
                .map(this::mapOrder)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponseDto getOrderById(User user, Long orderId) {
        if (user == null) {
            throw new IllegalArgumentException("User is required");
        }

        Order order = orderRepository.findByIdAndCustomer(orderId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        return mapOrder(order);
    }

    private OrderItem createOrderItem(Order order, CartItem cartItem) {
        Product product = productRepository.findById(cartItem.getProduct().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        int quantity = cartItem.getQuantity() == null ? 0 : cartItem.getQuantity();
        double price = product.getPrice() == null ? 0.0 : product.getPrice();
        product.setStockQuantity(product.getStockQuantity() - quantity);
        productRepository.save(product);

        return OrderItem.builder()
                .order(order)
                .product(product)
                .quantity(quantity)
                .price(price)
                .build();
    }

    private OrderResponseDto mapOrder(Order order, List<OrderItem> items) {
        return OrderResponseDto.builder()
                .id(order.getId())
                .customerId(order.getCustomer().getId())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .createdAt(order.getCreatedAt() == null ? null : order.getCreatedAt().format(FORMATTER))
                .items(items.stream().map(this::mapOrderItem).toList())
                .build();
    }

    private OrderResponseDto mapOrder(Order order) {
        return mapOrder(order, orderItemRepository.findAllByOrder(order));
    }

    private OrderItemResponseDto mapOrderItem(OrderItem item) {
        double price = item.getPrice() == null ? 0.0 : item.getPrice();
        int quantity = item.getQuantity() == null ? 0 : item.getQuantity();

        return OrderItemResponseDto.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .quantity(quantity)
                .price(price)
                .subtotal(price * quantity)
                .build();
    }
}
