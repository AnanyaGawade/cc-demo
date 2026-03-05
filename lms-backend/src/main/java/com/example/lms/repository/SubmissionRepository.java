package com.example.lms.repository;

import com.example.lms.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    // Get submissions older than 100 days (used in auto delete)
    List<Submission> findByUploadDateBefore(LocalDateTime date);

    // Get submissions by course
    List<Submission> findByCourseId(Long courseId);

    // Get submissions by student in a course
    List<Submission> findByCourseIdAndStudentName(Long courseId, String studentName);
}