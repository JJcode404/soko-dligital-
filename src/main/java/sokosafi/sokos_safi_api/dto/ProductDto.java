package sokosafi.sokos_safi_api.dto;

import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDto {
    private Long id;

    @NotBlank(message = "Product name is required")
    private String name;

    private String description;

    @NotNull(message = "Quantity is required")
    @Min(value = 0, message = "Quantity must be >= 0")
    @JsonAlias({"stockQuantity", "stock_quantity"})
    private Integer quantity;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Price must be >= 0")
    private BigDecimal price;
    private Double priceDouble;

    private String createdAt;

    @NotNull(message = "Category id is required")
    private Long categoryId;

    private Long vendorId;
}
