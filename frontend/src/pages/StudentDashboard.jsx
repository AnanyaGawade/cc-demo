import { useState, useEffect } from "react";
import SidebarStudent from "../components/SidebarStudent";
import api from "../services/api";

function StudentDashboard() {
  const [view, setView] = useState("classrooms");
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [activeTab, setActiveTab] = useState("stream");

  const [posts, setPosts] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [notes, setNotes] = useState([]);

  const [assignmentFiles, setAssignmentFiles] = useState({});
  const [noteFile, setNoteFile] = useState(null);

  const [joinCode, setJoinCode] = useState(""); // NEW: join classroom by code

  const [user] = useState(() => JSON.parse(localStorage.getItem("user")));

  // ======================
  // LOAD STUDENT CLASSROOMS
  // ======================
  const loadClassrooms = () => {
    if (user) {
      api.get(`/api/student/${user.id}/courses`)
        .then(res => setClassrooms(res.data))
        .catch(err => console.log(err));
    }
  };

  useEffect(() => {
    loadClassrooms();
  }, []);

  // ======================
  // LOAD COURSE DETAILS
  // ======================
  useEffect(() => {
    if (!selectedClassroom) return;

    const fetchDetails = async () => {
      try {
        const [postsRes, notesRes, assignmentsRes] = await Promise.all([
          api.get(`/api/posts/courses/${selectedClassroom.id}`),
          api.get(`/api/notes/courses/${selectedClassroom.id}`),
          api.get(`/api/assignments/courses/${selectedClassroom.id}`)
        ]);

        setPosts(postsRes.data);
        setNotes(notesRes.data);
        setAssignments(assignmentsRes.data);

        // initialize assignment file uploads
        const files = {};
        assignmentsRes.data.forEach(a => { files[a.id] = null; });
        setAssignmentFiles(files);

      } catch (err) {
        console.log(err);
      }
    };

    fetchDetails();
  }, [selectedClassroom]);

  // ======================
  // JOIN CLASSROOM
  // ======================
  const handleJoinClassroom = async () => {
    if (!joinCode.trim()) {
      alert("Enter a valid course code");
      return;
    }
    try {
      await api.post(`/api/student/${user.id}/join-course`, { code: joinCode.trim() });
      alert("Joined classroom successfully!");
      setJoinCode("");
      loadClassrooms(); // refresh classroom list
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Failed to join classroom");
    }
  };

  // ======================
  // FILE VALIDATION
  // ======================
  const isValidFile = (file) => {
    const allowedExtensions = ["pdf", "doc", "docx", "ppt"];
    const ext = file.name.split(".").pop().toLowerCase();
    return allowedExtensions.includes(ext);
  };

  // ======================
  // SUBMIT ASSIGNMENT
  // ======================
  const handleSubmitAssignment = async (assignmentId) => {
    const file = assignmentFiles[assignmentId];
    if (!file) { alert("Select a file to submit!"); return; }
    if (!isValidFile(file)) { alert("Invalid file type!"); return; }

    const formData = new FormData();
    formData.append("file", file);

    try {
      await api.post(`/api/assignments/${assignmentId}/submit`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      alert("Assignment submitted successfully!");
      setAssignmentFiles({ ...assignmentFiles, [assignmentId]: null });
    } catch (err) {
      console.log(err);
      alert("Submission failed");
    }
  };

  // ======================
  // UPLOAD NOTE
  // ======================
  const handleUploadNote = async () => {
    if (!noteFile) { alert("Select a file to upload!"); return; }
    if (!isValidFile(noteFile)) { alert("Invalid file type!"); return; }

    const formData = new FormData();
    formData.append("file", noteFile);
    formData.append("title", noteFile.name);

    try {
      const res = await api.post(`/api/notes/courses/${selectedClassroom.id}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setNotes([res.data, ...notes]);
      setNoteFile(null);
      alert("Note uploaded successfully!");
    } catch (err) {
      console.log(err);
      alert("Failed to upload note");
    }
  };

  // ======================
  // DOWNLOAD FILE
  // ======================
  const handleDownloadFile = async (fileId, fileName, type) => {
    try {
      const res = await api.get(`/${type}/download/${fileId}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.log(err);
      alert("Download failed");
    }
  };

  // ======================
  // VIEWS
  // ======================
  if (view === "classrooms") {
    return (
      <div className="dashboard">
        <SidebarStudent setView={setView} setSelectedClassroom={setSelectedClassroom} setActiveTab={setActiveTab} />
        <div className="content">
          <h2>My Classrooms</h2>

          {/* JOIN CLASSROOM */}
          <div className="join-classroom">
            <input 
              type="text" 
              placeholder="Enter course code to join" 
              value={joinCode} 
              onChange={(e) => setJoinCode(e.target.value)} 
            />
            <button onClick={handleJoinClassroom}>Join Classroom</button>
          </div>

          <div className="classrooms-grid">
            {classrooms.map(cls => (
              <div key={cls.id} className="classroom-card" onClick={() => { setSelectedClassroom(cls); setView("classroom"); setActiveTab("stream"); }}>
                <h3>{cls.name}</h3>
                <p>Code: {cls.code}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Classroom view remains same
  if (view === "classroom" && selectedClassroom) {
    return (
      <div className="dashboard">
        <SidebarStudent setView={setView} setSelectedClassroom={setSelectedClassroom} setActiveTab={setActiveTab} />
        <div className="content">
          <button onClick={() => setView("classrooms")}>← Back to Classrooms</button>
          <h2>{selectedClassroom.name}</h2>

          <div className="classroom-tabs">
            <button className={`tab ${activeTab === "stream" ? "active" : ""}`} onClick={() => setActiveTab("stream")}>Stream</button>
            <button className={`tab ${activeTab === "notes" ? "active" : ""}`} onClick={() => setActiveTab("notes")}>Notes</button>
            <button className={`tab ${activeTab === "assignments" ? "active" : ""}`} onClick={() => setActiveTab("assignments")}>Assignments</button>
            <button className={`tab ${activeTab === "grades" ? "active" : ""}`} onClick={() => setActiveTab("grades")}>Grades</button>
          </div>

          {activeTab === "stream" && posts.map(post => (
            <div key={post.id} className="post">
              <h4>{post.title}</h4>
              <span>{post.date}</span>
              <p>{post.content}</p>
            </div>
          ))}

          {activeTab === "notes" && (
            <div className="tab-content">
              <div className="upload-note">
                <h4>Upload Notes</h4>
                <input type="file" accept=".pdf,.doc,.docx,.ppt" onChange={(e) => setNoteFile(e.target.files[0])} />
                <button onClick={handleUploadNote}>Upload Note</button>
              </div>
              {notes.map(note => (
                <div key={note.id} className="note-item">
                  <h4>📄 {note.title}</h4>
                  <p>{note.description || ""}</p>
                  <button onClick={() => handleDownloadFile(note.id, note.title, "notes")}>Download</button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "assignments" && (
            <div className="tab-content">
              {assignments.map(a => (
                <div key={a.id} className="assignment-item">
                  <h4>{a.title}</h4>
                  <p>{a.description}</p>
                  <span>Due: {a.dueDate}</span>
                  <input type="file" accept=".pdf,.doc,.docx,.ppt" onChange={(e) => setAssignmentFiles({ ...assignmentFiles, [a.id]: e.target.files[0] })} />
                  <button onClick={() => handleSubmitAssignment(a.id)}>Submit Assignment</button>
                  {a.submittedFileName && <button onClick={() => handleDownloadFile(a.id, a.submittedFileName, "assignments")}>Download Submitted</button>}
                </div>
              ))}
            </div>
          )}

          {activeTab === "grades" && (
            <div className="tab-content">
              <h3>Grades</h3>
              <table className="grades-table">
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Grade</th>
                    <th>Feedback</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map(a => (
                    <tr key={a.id}>
                      <td>{a.title}</td>
                      <td>{a.grade || "--"}</td>
                      <td>{a.feedback || "--"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    );
  }

  return null;
}

export default StudentDashboard;