import React, { useEffect, useState } from "react";
import { getAssignments, downloadFile } from "../../services/courseService";
import SubmissionUpload from "./SubmissionUpload";

const AssignmentSection = ({ courseId, userRole }) => {
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    const res = await getAssignments(courseId);
    setAssignments(res.data);
  };

  return (
    <div className="assignment-section">
      <h3>Assignments</h3>

      <ul>
        {assignments.map((assignment) => (
          <li key={assignment.id}>
            <div>
              <strong>{assignment.title}</strong>
            </div>

            <a
              href={downloadFile(assignment.filePath)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Download Assignment
            </a>

            {userRole === "STUDENT" && (
              <SubmissionUpload
                courseId={courseId}
                assignmentId={assignment.id}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AssignmentSection;