package com.tenpearls.Contact_management_system.Security;

import com.tenpearls.Contact_management_system.User.User;
import com.tenpearls.Contact_management_system.User.UserRepository;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Slf4j
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final UserRepository userRepository;
    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
            String authrizationheader = request.getHeader("Authorization");
            if(authrizationheader == null || !authrizationheader.startsWith("Bearer ")){
//                System.out.println("Invalid or empty Authorization header :"+authrizationheader);
                filterChain.doFilter(request, response);
                return;
            }
            String token = authrizationheader.substring(7);
            try {
                String email = jwtService.extractEmail(token);
                System.out.println("Email agay har token say:"+ email);
                if(SecurityContextHolder.getContext().getAuthentication() == null) {
                    var checkuser = userRepository.findByEmail(email);
                    if(checkuser.isPresent()) {
                        User user = checkuser.get();
                        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(user, null, List.of());
                        SecurityContextHolder.getContext().setAuthentication(authentication);


                    }
                }
            }
            catch (JwtException | IllegalArgumentException ex) {
                // Invalid ya expired token: user authenticate nahi hoga
                SecurityContextHolder.clearContext();
            }
        filterChain.doFilter(request, response);
    }
}
