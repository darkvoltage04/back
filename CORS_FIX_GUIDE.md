# 🔧 CORS Error Fix Guide

## Problem
```
Access to XMLHttpRequest at 'http://localhost:8080/api/...' from origin 'http://localhost:4200' 
has been blocked by CORS policy: Response to preflight request doesn't pass access control check: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## Root Cause
Your Spring Boot backend is running but not configured to allow cross-origin requests from your Angular frontend.

## Solution

### Step 1: Check if Backend is Running
```powershell
# Navigate to your backend directory
cd "C:\Users\2440530\OneDrive - Cognizant\Desktop\new project\lams"

# Check if server is running (should show "Started LamsApplication")
# If not running, start it:
.\mvnw.cmd spring-boot:run
```

### Step 2: Add CORS Configuration to Spring Boot

**File:** `src/main/java/com/backend/lams/config/WebConfig.java`

```java
package com.backend.lams.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:4200"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", configuration);
        return source;
    }
}
```

### Step 3: Update Security Configuration

**File:** `src/main/java/com/backend/lams/config/SecurityConfig.java`

Add this method to your SecurityConfig class:

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOriginPatterns(Arrays.asList("*"));
    configuration.setAllowedMethods(Arrays.asList("HEAD", "GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
    configuration.setAllowCredentials(true);
    configuration.setAllowedHeaders(Arrays.asList("*"));
    configuration.setExposedHeaders(Arrays.asList("X-Auth-Token", "Authorization", "Access-Control-Allow-Origin", "Access-Control-Allow-Credentials"));
    
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
}
```

And update your SecurityFilterChain:

```java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf -> csrf.disable())
        .authorizeHttpRequests(authz -> authz
            .requestMatchers("/api/auth/**").permitAll()
            .anyRequest().authenticated()
        )
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
    
    return http.build();
}
```

### Step 4: Alternative - Controller Level CORS

If the above doesn't work, add CORS annotations to your controllers:

```java
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class AuthController {
    // ... your controller methods
}

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class EmployeeController {
    // ... your controller methods
}
```

### Step 5: Application Properties

Add these to `application.properties` or `application.yml`:

```properties
# application.properties
server.port=8080
spring.web.cors.allowed-origins=http://localhost:4200
spring.web.cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
spring.web.cors.allowed-headers=*
spring.web.cors.allow-credentials=true
```

OR

```yaml
# application.yml
server:
  port: 8080

spring:
  web:
    cors:
      allowed-origins: "http://localhost:4200"
      allowed-methods: 
        - GET
        - POST
        - PUT
        - DELETE
        - OPTIONS
      allowed-headers: "*"
      allow-credentials: true
```

## Quick Test Steps

1. **Stop the backend** (Ctrl+C in terminal)
2. **Add CORS configuration** (use any of the methods above)
3. **Restart the backend**:
   ```powershell
   cd "C:\Users\2440530\OneDrive - Cognizant\Desktop\new project\lams"
   .\mvnw.cmd spring-boot:run
   ```
4. **Wait for:** "Started LamsApplication"
5. **Test the frontend** - the CORS errors should be gone

## Verification

After applying the fix:
1. Open browser console (F12)
2. Try to login in your Angular app
3. Check Network tab - requests should show status 200/201 instead of failed
4. No more CORS error messages

## Troubleshooting

### If CORS errors persist:

1. **Check backend logs** for CORS-related messages
2. **Verify the origin** in your frontend matches exactly: `http://localhost:4200`
3. **Try clearing browser cache** (Ctrl+Shift+R)
4. **Check if multiple CORS configurations conflict**

### Common Mistakes:
- ❌ `https://localhost:4200` (should be `http`)
- ❌ `localhost:4200` (missing protocol)
- ❌ `http://localhost:4200/` (trailing slash)
- ✅ `http://localhost:4200` (correct)

## Quick Fix Command

If you want to temporarily bypass CORS for testing, start Chrome with disabled security:

```powershell
# WARNING: Only for development testing!
"C:\Program Files\Google\Chrome\Application\chrome.exe" --disable-web-security --user-data-dir="C:\tmp\chrome_dev_session" --disable-features=VizDisplayCompositor
```

But the proper solution is to fix CORS on the backend.

---

**Status:** Apply any of the CORS configurations above to your Spring Boot backend and restart the server.
