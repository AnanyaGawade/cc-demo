package com.example.lms.controller;

import com.example.lms.entity.Submission;
import com.example.lms.entity.Course;
import com.example.lms.repository.SubmissionRepository;
import com.example.lms.repository.CourseRepository;
import com.example.lms.service.FileStorageService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/submission")
@CrossOrigin
public class SubmissionController {

    private final SubmissionRepository submissionRepository;
    private final CourseRepository courseRepository;
    private final FileStorageService fileStorageService;

    public SubmissionController(SubmissionRepository submissionRepository,
                                CourseRepository courseRepository,
                                FileStorageService fileStorageService) {
        this.submissionRepository = submissionRepository;
        this.courseRepository = courseRepository;
        this.fileStorageService = fileStorageService;
    }

    // ✅ Student uploads assignment
    @PostMapping("/upload")
    public Submission uploadSubmission(
            @RequestParam Long courseId,
            @RequestParam String studentName,
            @RequestParam MultipartFile file
    ) throws Exception {

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        String filePath = fileStorageService.saveFile(file);

        Submission submission = new Submission();
        submission.setStudentName(studentName);
        submission.setFileName(file.getOriginalFilename());
        submission.setFilePath(filePath);
        submission.setUploadDate(LocalDateTime.now());
        submission.setCourse(course);

        return submissionRepository.save(submission);
    }

    // ✅ Get all submissions for a course (Faculty use)
    @GetMapping("/course/{courseId}")
    public List<Submission> getSubmissionsByCourse(@PathVariable Long courseId) {
        return submissionRepository.findByCourseId(courseId);
    }

    // ✅ Get submissions by student in course
    @GetMapping("/course/{courseId}/student/{studentName}")
    public List<Submission> getStudentSubmissions(
            @PathVariable Long courseId,
            @PathVariable String studentName) {

        return submissionRepository
                .findByCourseIdAndStudentName(courseId, studentName);
    }

    // ✅ Delete submission manually (optional)
    @DeleteMapping("/{id}")
    public String deleteSubmission(@PathVariable Long id) {

        Submission submission = submissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        submissionRepository.delete(submission);

        return "Submission deleted successfully";
    }
}