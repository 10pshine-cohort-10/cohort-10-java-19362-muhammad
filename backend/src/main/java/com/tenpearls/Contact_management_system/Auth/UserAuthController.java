package com.tenpearls.Contact_management_system.Auth;


import com.tenpearls.Contact_management_system.User.User;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class UserAuthController {

    @Autowired
    private UserAuthService userAuthService;

    @PostMapping ("/api/auth/register")

    public ResponseEntity<?> register(  @RequestBody RegisterDto registerDto) {

      return    userAuthService.register(registerDto);




    }
    @PostMapping ("/api/auth/login")
    public ResponseEntity<?> login(@RequestBody LoginDto loginDto ) {

        return  userAuthService.login(loginDto );


    }

    @GetMapping("api/auth/allcontacts")
    public ResponseEntity<?> getAllContacts(Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        assert currentUser != null;
        Long userid = currentUser.getId() ;
        return userAuthService.getAllContacts(userid);
    }
//    @PutMapping  ("/api/auth/change-password")
//    public ResponseEntity<?> changePassword() {
//
//    }


}
