package com.codelens;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class CodelensApplication {

    public static void main(String[] args) {
        SpringApplication.run(CodelensApplication.class, args);
    }
}
