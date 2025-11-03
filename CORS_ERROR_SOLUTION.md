# 🚨 CORS Error - Backend Configuration Required

## Current Status
❌ **CORS Error Detected**  
Your Angular frontend cannot communicate with the Spring Boot backend due to CORS policy.

## Error Message
```
Access to XMLHttpRequest at 'http://localhost:8080/api/...' from origin 'http://localhost:4200' 
has been blocked by CORS policy
```

## What This Means
- ✅ Frontend is working correctly
- ✅ Backend is running on port 8080
- ❌ Backend is not configured to accept requests from frontend

## Immediate Fix Required

### Option 1: Quick Controller Fix (Fastest)
Add this annotation to ALL your Spring Boot controllers:

```java
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
```

Example:
```java
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class AuthController {
    // your methods
}
```

### Option 2: Global CORS Configuration (Recommended)
Create `WebConfig.java` in your backend:

```java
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
}
```

## Steps to Fix

1. **Navigate to backend:**
   ```
   cd "C:\Users\2440530\OneDrive - Cognizant\Desktop\new project\lams"
   ```

2. **Apply one of the CORS fixes above**

3. **Restart backend:**
   ```
   .\mvnw.cmd spring-boot:run
   ```

4. **Test frontend again**

## After Fix Applied
✅ Login should work  
✅ Dashboard should load data  
✅ All API calls should succeed  
✅ No more CORS errors in console  

---

**See `CORS_FIX_GUIDE.md` for detailed implementation steps.**
