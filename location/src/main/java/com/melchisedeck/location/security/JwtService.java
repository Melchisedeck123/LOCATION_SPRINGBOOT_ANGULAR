package com.melchisedeck.location.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.function.Function;

@Component
public class JwtService {

    private final Key signingKey;
    private final long expirationMillis;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms:86400000}") long expirationMillis
    ) {
        byte[] keyBytes;
        try {
            keyBytes = Decoders.BASE64.decode(secret);     // d'abord Base64 standard
        } catch (Exception e1) {
            try {
                keyBytes = Decoders.BASE64URL.decode(secret); // puis Base64URL
            } catch (Exception e2) {
                keyBytes = secret.getBytes(java.nio.charset.StandardCharsets.UTF_8); // sinon chaîne brute
            }
        }
        if (keyBytes.length < 32) {
            throw new io.jsonwebtoken.security.WeakKeyException(
                    "JWT secret trop court: " + (keyBytes.length * 8) + " bits. Il faut >= 256 bits."
            );
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        this.expirationMillis = expirationMillis;
    }

    public String generateToken(UserDetails user, Map<String, Object> extraClaims) {
        Instant now = Instant.now();

        // 👇 Si ton UserDetails est un AppUser, ajoute le rôle au payload
        if (user instanceof com.melchisedeck.location.auth.AppUser appUser) {
            extraClaims = new java.util.HashMap<>(extraClaims);
            extraClaims.put("role", appUser.getRole().name());
        }

        return Jwts.builder()
                .setClaims(extraClaims)
                .setSubject(user.getUsername())
                .setIssuedAt(Date.from(now))
                .setExpiration(new Date(now.toEpochMilli() + expirationMillis))
                .signWith(signingKey, io.jsonwebtoken.SignatureAlgorithm.HS256)
                .compact();
    }

    public String generateToken(UserDetails user) {
        return generateToken(user, Map.of());
    }

    public boolean isTokenValid(String token, UserDetails user) {
        String subject = extractClaim(token, Claims::getSubject);
        return subject.equals(user.getUsername()) && !isExpired(token);
    }

    public boolean isExpired(String token) {
        Date exp = extractClaim(token, Claims::getExpiration);
        return exp.before(new Date());
    }

    public <T> T extractClaim(String token, Function<Claims, T> resolver) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();
        return resolver.apply(claims);
    }

    // 🔹 méthode utilitaire pratique
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }
}
