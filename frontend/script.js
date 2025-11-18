// Global variables
let students = [];
const API_BASE = 'http://localhost:8000/api';

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    loadStudents();
    setupEventListeners();
    initializeTheme();
});

function setupEventListeners() {
    // Form submission
    document.getElementById('studentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        handleFormSubmit();
    });

    // Clear form
    document.getElementById('clearBtn').addEventListener('click', clearForm);

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Enter key for search
    document.getElementById('searchRollNo').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchStudent();
        }
    });
}

function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.className = savedTheme;
    updateThemeToggleIcon(savedTheme);
}

function toggleTheme() {
    const html = document.documentElement;
    const newTheme = html.classList.contains('dark') ? 'light' : 'dark';
    
    html.className = newTheme;
    localStorage.setItem('theme', newTheme);
    updateThemeToggleIcon(newTheme);
}

function updateThemeToggleIcon(theme) {
    const icon = document.querySelector('#themeToggle i');
    if (theme === 'dark') {
        icon.className = 'fas fa-moon text-yellow-400';
    } else {
        icon.className = 'fas fa-sun text-orange-500';
    }
}

// API helper function
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    if (data && (method === 'POST' || method === 'PUT')) {
        options.body = JSON.stringify(data);
    }
    
    try {
        console.log(`Making ${method} request to: ${API_BASE}${endpoint}`);
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('API response:', result);
        return result;
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

async function loadStudents() {
    showLoadingState(true);
    
    try {
        console.log('Loading students from API...');
        const result = await apiCall('/students');
        
        if (Array.isArray(result)) {
            students = result;
            console.log(`Loaded ${students.length} students from server`);
            updateStats();
        } else {
            console.error('Unexpected response format:', result);
            students = [];
        }
        
        renderStudentsTable();
        showToast('Students loaded successfully!', 'success');
    } catch (error) {
        console.error('Error loading students from API:', error);
        showToast('Failed to load students. Using demo data.', 'error');
        students = getMockStudents();
        renderStudentsTable();
    } finally {
        showLoadingState(false);
    }
}

function getMockStudents() {
    return [
        { roll_no: 101, name: "John Doe", age: 20, marks: 85.5, grade: "A" },
        { roll_no: 102, name: "Jane Smith", age: 19, marks: 72.0, grade: "B" },
        { roll_no: 103, name: "Mike Johnson", age: 21, marks: 90.0, grade: "A" }
    ];
}

function renderStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    const emptyState = document.getElementById('emptyState');
    
    tbody.innerHTML = '';

    if (students.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    } else {
        emptyState.classList.add('hidden');
    }

    students.forEach((student, index) => {
        const row = document.createElement('tr');
        row.className = `hover:bg-gray-800 transition-colors duration-300 animate-fade-in delay-${index % 5}`;
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg p-2 mr-3">
                        <i class="fas fa-id-card text-white text-sm"></i>
                    </div>
                    <span class="font-semibold text-cyan-400">${student.roll_no}</span>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-white">${student.name}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-900 text-blue-200">
                    ${student.age} yrs
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-semibold text-white">${student.marks}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                    student.grade === 'A' ? 'bg-green-900 text-green-200' :
                    student.grade === 'B' ? 'bg-blue-900 text-blue-200' :
                    student.grade === 'C' ? 'bg-yellow-900 text-yellow-200' :
                    student.grade === 'D' ? 'bg-orange-900 text-orange-200' :
                    'bg-red-900 text-red-200'
                }">
                    ${student.grade}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button onclick="viewStudent(${student.roll_no})" 
                            class="bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-2 rounded-lg transition-all duration-300 transform hover:scale-105">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="editStudent(${student.roll_no})" 
                            class="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded-lg transition-all duration-300 transform hover:scale-105">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteStudent(${student.roll_no})" 
                            class="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-all duration-300 transform hover:scale-105">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function updateStats() {
    document.getElementById('studentCount').textContent = students.length;
    document.getElementById('totalStudents').textContent = students.length;
    
    if (students.length > 0) {
        const avgMarks = students.reduce((sum, student) => sum + student.marks, 0) / students.length;
        document.getElementById('avgMarks').textContent = avgMarks.toFixed(1);
    } else {
        document.getElementById('avgMarks').textContent = '0';
    }
}

function calculateGrade(marks) {
    if (marks >= 90) return 'A';
    else if (marks >= 75) return 'B';
    else if (marks >= 60) return 'C';
    else if (marks >= 40) return 'D';
    else return 'F';
}

async function handleFormSubmit() {
    const rollNo = parseInt(document.getElementById('rollNo').value);
    const name = document.getElementById('name').value.trim();
    const age = parseInt(document.getElementById('age').value);
    const marks = parseFloat(document.getElementById('marks').value);
    const actionType = document.getElementById('actionType').value;
    const currentRollNo = parseInt(document.getElementById('currentRollNo').value);

    // Validation
    if (!rollNo || rollNo <= 0) {
        showToast('Please enter a valid roll number (positive integer)', 'error');
        return;
    }
    if (!name) {
        showToast('Please enter student name', 'error');
        return;
    }
    if (!age || age < 10 || age > 60) {
        showToast('Please enter a valid age (10-60)', 'error');
        return;
    }
    if (isNaN(marks) || marks < 0 || marks > 100) {
        showToast('Please enter valid marks (0-100)', 'error');
        return;
    }

    const grade = calculateGrade(marks);
    const studentData = { roll_no: rollNo, name, age, marks, grade };

    try {
        let result;
        if (actionType === 'add') {
            result = await apiCall('/students', 'POST', studentData);
            if (result.success) {
                showToast('Student added successfully!', 'success');
            } else {
                throw new Error(result.error || 'Failed to add student');
            }
        } else if (actionType === 'edit') {
            result = await apiCall(`/students/${currentRollNo}`, 'PUT', studentData);
            if (result.success) {
                showToast('Student updated successfully!', 'success');
            } else {
                throw new Error(result.error || 'Failed to update student');
            }
        }
        
        // Reload the student list from server
        await loadStudents();
        clearForm();
        
    } catch (error) {
        console.error('Save error:', error);
        if (error.message.includes('Failed to add student') || error.message.includes('500')) {
            showToast('Error: Student with this roll number might already exist', 'error');
        } else {
            showToast('Error saving student: ' + error.message, 'error');
        }
    }
}

function clearForm() {
    document.getElementById('studentForm').reset();
    document.getElementById('actionType').value = 'add';
    document.getElementById('currentRollNo').value = '';
    document.getElementById('submitBtn').innerHTML = '<i class="fas fa-plus mr-2"></i>Add Student';
    showToast('Form cleared', 'info');
}

async function searchStudent() {
    const searchInput = document.getElementById('searchRollNo').value.trim();
    if (!searchInput) {
        showToast('Please enter a roll number to search', 'warning');
        return;
    }

    const rollNo = parseInt(searchInput);
    if (isNaN(rollNo) || rollNo <= 0) {
        showToast('Please enter a valid roll number (positive integer)', 'error');
        return;
    }

    try {
        const student = await apiCall(`/students/${rollNo}`);
        
        if (student && !student.error) {
            showStudentDetails(student);
            showToast(`Student found: ${student.name}`, 'success');
        } else {
            showToast(`Student with roll number ${rollNo} not found!`, 'error');
        }
    } catch (error) {
        console.error('Search error:', error);
        // Fallback to client-side search
        const localStudent = students.find(s => s.roll_no === rollNo);
        if (localStudent) {
            showStudentDetails(localStudent);
            showToast('Student found in local cache', 'info');
        } else {
            showToast(`Student with roll number ${rollNo} not found!`, 'error');
        }
    }
}

function viewStudent(rollNo) {
    const student = students.find(s => s.roll_no === rollNo);
    if (student) {
        showStudentDetails(student);
    } else {
        showToast('Student not found in local data', 'error');
    }
}

function editStudent(rollNo) {
    const student = students.find(s => s.roll_no === rollNo);
    if (student) {
        document.getElementById('rollNo').value = student.roll_no;
        document.getElementById('name').value = student.name;
        document.getElementById('age').value = student.age;
        document.getElementById('marks').value = student.marks;
        
        document.getElementById('actionType').value = 'edit';
        document.getElementById('currentRollNo').value = student.roll_no;
        document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save mr-2"></i>Update Student';
        
        // Scroll to form
        document.querySelector('[for="rollNo"]').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
        });
        
        showToast(`Editing student: ${student.name}`, 'info');
    } else {
        showToast('Student not found!', 'error');
    }
}

async function deleteStudent(rollNo) {
    const student = students.find(s => s.roll_no === rollNo);
    if (!student) {
        showToast('Student not found!', 'error');
        return;
    }

    if (confirm(`Are you sure you want to delete student: ${student.name} (Roll No: ${rollNo})?`)) {
        try {
            const result = await apiCall(`/students/${rollNo}`, 'DELETE');
            if (result.success) {
                showToast('Student deleted successfully!', 'success');
                await loadStudents(); // Reload the list from server
            } else {
                throw new Error(result.error || 'Failed to delete student');
            }
        } catch (error) {
            console.error('Delete error:', error);
            showToast('Error deleting student: ' + error.message, 'error');
        }
    }
}

function showStudentDetails(student) {
    const detailsDiv = document.getElementById('studentDetails');
    detailsDiv.innerHTML = `
        <div class="grid grid-cols-2 gap-4">
            <div class="bg-gray-800 p-4 rounded-xl">
                <div class="text-sm text-gray-400">Roll Number</div>
                <div class="text-lg font-bold text-cyan-400">${student.roll_no}</div>
            </div>
            <div class="bg-gray-800 p-4 rounded-xl">
                <div class="text-sm text-gray-400">Grade</div>
                <div class="text-lg font-bold ${
                    student.grade === 'A' ? 'text-green-400' :
                    student.grade === 'B' ? 'text-blue-400' :
                    student.grade === 'C' ? 'text-yellow-400' :
                    student.grade === 'D' ? 'text-orange-400' : 'text-red-400'
                }">${student.grade}</div>
            </div>
            <div class="bg-gray-800 p-4 rounded-xl col-span-2">
                <div class="text-sm text-gray-400">Full Name</div>
                <div class="text-lg font-bold text-white">${student.name}</div>
            </div>
            <div class="bg-gray-800 p-4 rounded-xl">
                <div class="text-sm text-gray-400">Age</div>
                <div class="text-lg font-bold text-white">${student.age} years</div>
            </div>
            <div class="bg-gray-800 p-4 rounded-xl">
                <div class="text-sm text-gray-400">Marks</div>
                <div class="text-lg font-bold text-white">${student.marks}</div>
            </div>
            ${student.id ? `
            <div class="bg-gray-800 p-4 rounded-xl col-span-2">
                <div class="text-sm text-gray-400">Database ID</div>
                <div class="text-lg font-bold text-purple-400">${student.id}</div>
            </div>
            ` : ''}
        </div>
    `;
    
    document.getElementById('studentModal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('studentModal').classList.add('hidden');
}

function exportToJSON() {
    if (students.length === 0) {
        showToast('No students to export!', 'warning');
        return;
    }
    
    const dataStr = JSON.stringify(students, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `students_export_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showToast(`Exported ${students.length} students to JSON file`, 'success');
}

function showLoadingState(show) {
    const loadingState = document.getElementById('loadingState');
    const tableBody = document.getElementById('studentsTableBody');
    
    if (show) {
        loadingState.classList.remove('hidden');
        tableBody.innerHTML = '';
    } else {
        loadingState.classList.add('hidden');
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');
    
    // Set icon and color based on type
    const icons = {
        success: 'fas fa-check-circle text-green-400',
        error: 'fas fa-exclamation-circle text-red-400',
        warning: 'fas fa-exclamation-triangle text-yellow-400',
        info: 'fas fa-info-circle text-blue-400'
    };
    
    toastIcon.className = icons[type] || icons.info;
    toastMessage.textContent = message;
    
    // Show toast
    toast.classList.remove('translate-x-full');
    
    // Hide after 4 seconds
    setTimeout(() => {
        toast.classList.add('translate-x-full');
    }, 4000);
}

// Close modal on outside click
document.getElementById('studentModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Test API connection when page loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        showToast('Welcome to Student Management System!', 'info');
    }, 1000);
});