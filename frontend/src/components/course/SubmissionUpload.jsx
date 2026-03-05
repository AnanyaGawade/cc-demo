import React, { useState } from "react";
import { uploadSubmission } from "../../services/courseService";

const SubmissionUpload = ({ courseId, assignmentId }) => {
  const [file, setFile] = useState(null);

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("assignmentId", assignmentId);

    await uploadSubmission(courseId, formData);
    alert("Assignment submitted successfully!");
    setFile(null);
  };

  return (
    <div style={{ marginTop: "10px" }}>
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />
      <button onClick={handleUpload}>
        Submit Assignment
      </button>
    </div>
  );
};

export default SubmissionUpload;