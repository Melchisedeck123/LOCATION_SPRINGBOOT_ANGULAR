package com.melchisedeck.location.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name="equipments")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Equipment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(nullable = false) @NotBlank
    private String name;

    @Column(precision = 12, scale = 2, nullable = false)
    @NotNull @Positive
    private BigDecimal pricePerDay;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String photoUrl;

    @Min(0)
    @Column(nullable = false)
    private Integer availableQuantity;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist void onCreate(){ this.createdAt = Instant.now(); }
}