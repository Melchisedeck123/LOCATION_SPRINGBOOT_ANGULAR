package com.melchisedeck.location.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordHasher {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("Usage: java PasswordHasher <raw-password>");
            System.exit(1);
        }
        String raw = args[0];
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String hashed = encoder.encode(raw);
        System.out.println(hashed);
    }
}
