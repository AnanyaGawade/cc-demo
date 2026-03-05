package com.example.lms.controller;

import com.example.lms.entity.Notes;
import com.example.lms.entity.Course;
import com.example.lms.repository.NotesRepository;
import com.example.lms.repository.CourseRepository;
import com.example.lms.service.FileStorageService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin
public class NotesController {

    private final NotesRepository notesRepository;
    private final CourseRepository courseRepository;
    private final FileStorageService fileStorageService;

    public NotesController(NotesRepository notesRepository,
                           CourseRepository courseRepository,
                           FileStorageService fileStorageService) {
        this.notesRepository = notesRepository;
        this.courseRepository = courseRepository;
        this.fileStorageService = fileStorageService;
    }

    // ✅ Upload Notes or Assignment
    @PostMapping("/upload")
    public Notes uploadNotes(
            @RequestParam Long courseId,
            @RequestParam String title,
            @RequestParam String type,
            @RequestParam MultipartFile file
    ) throws Exception {

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        String filePath = fileStorageService.saveFile(file);

        Notes notes = new Notes();
        notes.setTitle(title);
        notes.setType(type);
        notes.setFileName(file.getOriginalFilename());
        notes.setFilePath(filePath);
        notes.setUploadDate(LocalDateTime.now());
        notes.setCourse(course);

        return notesRepository.save(notes);
    }

    // ✅ Get all notes for a course
    @GetMapping("/course/{courseId}")
    public List<Notes> getNotesByCourse(@PathVariable Long courseId) {
        return notesRepository.findByCourseId(courseId);
    }

    // ✅ Delete note manually (optional)
    @DeleteMapping("/{id}")
    public String deleteNote(@PathVariable Long id) {

        Notes notes = notesRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        notesRepository.delete(notes);

        return "Note deleted successfully";
    }
}