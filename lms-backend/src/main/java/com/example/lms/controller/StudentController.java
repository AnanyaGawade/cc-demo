package com.example.lms.controller;

import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import com.example.lms.dto.CourseDTO;
import com.example.lms.entity.Course;
import com.example.lms.entity.Role;
import com.example.lms.entity.User;
import com.example.lms.repository.CourseRepository;
import com.example.lms.repository.UserRepository;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    @Autowired
    public StudentController(UserRepository userRepository, CourseRepository courseRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
    }

    private boolean isStudent(User user) {
        return user.getRole() != null && user.getRole().name().equalsIgnoreCase("STUDENT");
    }

    @GetMapping("/{id}/courses")
    @Transactional
    public ResponseEntity<?> getStudentCourses(@PathVariable Long id) {
        User student = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (!isStudent(student)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("User is not a student");
        }

        // Map courses to DTO to avoid lazy-loading / circular reference
        Set<CourseDTO> courses = student.getCourses().stream()
                .map(c -> new CourseDTO(c.getId(), c.getName(), c.getCode()))
                .collect(Collectors.toSet());

        return ResponseEntity.ok(courses);
    }

    @PostMapping("/{id}/join-course")
    @Transactional
    public ResponseEntity<?> joinCourse(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User student = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (!isStudent(student)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("User is not a student");
        }

        String code = body.get("code");
        if (code == null || code.isEmpty()) {
            return ResponseEntity.badRequest().body("Course code is required");
        }

        Course course = courseRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (student.getCourses().contains(course)) {
            return ResponseEntity.badRequest().body("Already joined this course");
        }

        student.getCourses().add(course);
        userRepository.save(student);

        return ResponseEntity.ok("Joined course successfully");
    }
}