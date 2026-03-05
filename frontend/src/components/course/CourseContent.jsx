import React from "react";
import NotesSection from "./NotesSection";
import AssignmentSection from "./AssignmentSection";

const CourseContent = ({ courseId, userRole }) => {
  return (
    <div className="course-content">
      <h2>Course Content</h2>

      <NotesSection courseId={courseId} userRole={userRole} />

      <AssignmentSection courseId={courseId} userRole={userRole} />
    </div>
  );
};

export default CourseContent;