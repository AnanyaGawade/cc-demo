package com.example.lms.service;

import com.example.lms.entity.Submission;
import com.example.lms.repository.SubmissionRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.File;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AutoDeleteService {

    private final SubmissionRepository submissionRepository;

    public AutoDeleteService(SubmissionRepository submissionRepository) {
        this.submissionRepository = submissionRepository;
    }

    @Scheduled(cron = "0 0 0 * * ?") // runs daily at midnight
    public void deleteOldSubmissions() {

        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(100);

        List<Submission> oldSubmissions =
                submissionRepository.findByUploadDateBefore(cutoffDate);

        for (Submission submission : oldSubmissions) {

            File file = new File(submission.getFilePath());
            if (file.exists()) {
                file.delete();
            }

            submissionRepository.delete(submission);
        }
    }
}