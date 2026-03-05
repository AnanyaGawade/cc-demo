package com.example.lms.repository;

import com.example.lms.entity.Notes;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotesRepository extends JpaRepository<Notes, Long> {

    // Get all notes for a specific course
    List<Notes> findByCourseId(Long courseId);

    // Optional: Get only assignments of a course
    List<Notes> findByCourseIdAndType(Long courseId, String type);
}