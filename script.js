const STORAGE_KEY = "student-management-system";
const form = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");
const gradeInput = document.getElementById("grade");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const searchInput = document.getElementById("searchInput");
const tableBody = document.getElementById("studentTableBody");
const submitButton = form.querySelector("button[type='submit']")

let students = loadStudents();
let editingId = null;

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return seedStudents();
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : seedStudents();
  } catch {
    return seedStudents();
  }
}

function seedStudents() {
  return [
    { id: "1", name: "Aisha Khan", email: "aisha@example.com", course: "Computer Science", grade: "A" },
    { id: "2", name: "Marcus Lee", email: "marcus@example.com", course: "Business", grade: "B+" },
  ];
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function resetForm() {
  form.reset();
  studentIdInput.value = "";
  editingId = null;
  formTitle.textContent = "Add Student";
  submitButton.textContent = "Save Student";
  cancelBtn.classList.add("hidden");
}

function renderStudents(filter = "") {
  const query = filter.trim().toLowerCase();
  const filtered = students.filter((student) => {
    const values = `${student.name} ${student.email} ${student.course}`.toLowerCase();
    return values.includes(query);
  });

  if (!filtered.length) {
    tableBody.innerHTML = '<tr><td colspan="5" class="empty">No students found.</td></tr>';
    return;
  }

  tableBody.innerHTML = filtered
    .map(
      (student) => `
        <tr>
          <td>${student.name}</td>
          <td>${student.email}</td>
          <td>${student.course}</td>
          <td>${student.grade}</td>
          <td>
            <div class="action-group">
              <button class="secondary edit-btn" data-id="${student.id}">Edit</button>
              <button class="danger delete-btn" data-id="${student.id}">Delete</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const student = {
    id: editingId || crypto.randomUUID(),
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    course: courseInput.value.trim(),
    grade: gradeInput.value.trim(),
  };

  if (!student.name || !student.email || !student.course || !student.grade) {
    alert("Please complete all fields.");
    return;
  }

  if (editingId) {
    students = students.map((item) => (item.id === editingId ? student : item));
  } else {
    students.unshift(student);
  }

  saveStudents();
  renderStudents(searchInput.value);
  resetForm();
});

tableBody.addEventListener("click", (event) => {
  const target = event.target;

  if (target.classList.contains("edit-btn")) {
    const id = target.getAttribute("data-id");
    const student = students.find((item) => item.id === id);

    if (!student) return;

    editingId = student.id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    courseInput.value = student.course;
    gradeInput.value = student.grade;
    studentIdInput.value = student.id;
    formTitle.textContent = "Edit Student";
    submitButton.textContent = "Update Student";
    cancelBtn.classList.remove("hidden");
    nameInput.focus();
  }

  if (target.classList.contains("delete-btn")) {
    const id = target.getAttribute("data-id");
    students = students.filter((item) => item.id !== id);
    saveStudents();
    renderStudents(searchInput.value);
  }
});

cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", (event) => renderStudents(event.target.value));

resetForm();
renderStudents();
