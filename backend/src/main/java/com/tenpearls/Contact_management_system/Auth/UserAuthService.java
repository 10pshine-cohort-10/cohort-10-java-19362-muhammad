package com.tenpearls.Contact_management_system.Auth;

import com.tenpearls.Contact_management_system.Security.JwtService;
import com.tenpearls.Contact_management_system.User.User;
import com.tenpearls.Contact_management_system.User.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;


@Slf4j
@Service
public class UserAuthService {
@Autowired
private UserRepository userRepository;
private final PasswordEncoder passwordEncoder;
private final JwtService jwtService;

    public UserAuthService(PasswordEncoder passwordEncoder , JwtService jwtService) {
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }


    public ResponseEntity<?> register(RegisterDto dto) {

        if (dto == null) {
            return ResponseEntity.badRequest().body("Request cannot be null");
        }

        String email = dto.getEmail();
        String password = dto.getPassword();
//check the password is not null and the length is at least 8 characters
        boolean validPassword = password != null
                && !password.isBlank()
                && password.length() >= 8;
//check weather emailis not null and the format in email format
        boolean validEmail = Stream.of(email)
                .filter(Objects::nonNull)
                .anyMatch(e -> e.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"));

        if (!validPassword) {
            return ResponseEntity.badRequest().body("Password must be at least 8 characters");
        }

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            return ResponseEntity.badRequest().body("Password must not exceed 72 bytes");
        }

        if (!validEmail) {
            return ResponseEntity.badRequest().body("Invalid email format");
        }
        Optional<User> checkuser = userRepository.findByEmail(email);

        if (checkuser.isPresent()) {
            log.warn("User with email {} already exists", email);
            return ResponseEntity.badRequest().body("User already exists");
        }
        User user =  new User();

        user.setEmail(email);
        user.setFirstName(dto.getFirstname());
        user.setLastName(dto.getLastname());
        user.setPassword(passwordEncoder.encode(password));
        try {

            userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            // Do requests ek saath aayin aur dusri unique constraint se takra gayi
            log.warn("Registration failed: duplicate email detected at save");
            return ResponseEntity.badRequest().body("User already exists");
        }

        log.info("User registered with id: {}", user.getId());
        return ResponseEntity.ok("Registration successful");
    }
    public ResponseEntity<?> login(LoginDto dto) {

        if (dto == null || dto.getEmail() == null || dto.getPassword() == null) {
            log.error("Email and password are required");
            return ResponseEntity.badRequest()
                    .body("Email and password are required");
        }

        Optional<User> optionalUser = userRepository.findByEmail(dto.getEmail());
        if (optionalUser.isEmpty()) {
            log.warn("User with email {} not found", dto.getEmail());
            return ResponseEntity.status(401).body("Invalid email or password");
        }
        User user = optionalUser.get();
        // Raw password ko database ke BCrypt hash se compare karo
        boolean passwordMatches = passwordEncoder.matches(dto.getPassword(), user.getPassword());
        if (!passwordMatches) {
            log.warn("Invalid email or password");
            return ResponseEntity.status(401).body("Invalid email or password");
        }
        // Credentials correct hain, ab JWT generate hoga
        String token = jwtService.generateToken(user.getEmail());
        log.info("Login successful");
        return ResponseEntity.ok(
                java.util.Map.of(
                        "message", "Login successful",
                        "token", token,
                        "tokenType", "Bearer"
                )
        );


    }

    public ResponseEntity<?> getAllContacts(Long userid) {

        Optional<User> checkuser = userRepository.findById(userid);
        if(checkuser.isEmpty()) {
            return ResponseEntity.badRequest().body("User not found");
        }

        User user = checkuser.get();
        return ResponseEntity.ok(user.getEmail());


    }
}
