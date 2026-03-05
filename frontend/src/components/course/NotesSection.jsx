import React, { useEffect, useState } from "react";
import { getNotes, uploadNote, downloadFile } from "../../services/courseService";

const NotesSection = ({ courseId, userRole }) => {
  const [notes, setNotes] = useState([]);
  const [file, setFile] = useState(null);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    const res = await getNotes(courseId);
    setNotes(res.data);
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    await uploadNote(courseId, formData);
    setFile(null);
    loadNotes();
  };

  return (
    <div className="notes-section">
      <h3>Notes</h3>

      {userRole === "FACULTY" && (
        <div>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
          />
          <button onClick={handleUpload}>Upload Note</button>
        </div>
      )}

      <ul>
        {notes.map((note) => (
          <li key={note.id}>
            {note.title}
            <a
              href={downloadFile(note.filePath)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Download
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NotesSection;