import http.server
import socketserver
import json
import sqlite3
import os
from urllib.parse import urlparse

PORT = 8000

class StudentAPIHandler:
    @staticmethod
    def get_db_connection():
        """Get database connection with error handling"""
        try:
            # Use absolute path to avoid path issues
            db_path = os.path.join(os.path.dirname(__file__), '..', 'backend', 'student_db.db')
            db_path = os.path.abspath(db_path)
            
            print(f"Connecting to database: {db_path}")
            print(f"Database exists: {os.path.exists(db_path)}")
            
            conn = sqlite3.connect(db_path)
            return conn
        except Exception as e:
            print(f"Database connection error: {e}")
            return None
    
    @staticmethod
    def initialize_database():
        """Initialize database if it doesn't exist"""
        try:
            conn = StudentAPIHandler.get_db_connection()
            if not conn:
                return False
                
            cursor = conn.cursor()
            
            # Check if students table exists
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='students'")
            table_exists = cursor.fetchone()
            
            if not table_exists:
                print("Creating students table...")
                cursor.execute('''
                    CREATE TABLE students (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        roll_no INTEGER UNIQUE NOT NULL,
                        name TEXT NOT NULL,
                        age INTEGER NOT NULL,
                        grade CHAR(1),
                        marks REAL
                    )
                ''')
                
                # Insert sample data
                sample_students = [
                    (101, 'John Doe', 20, 'A', 85.5),
                    (102, 'Jane Smith', 19, 'B', 72.0),
                    (103, 'Mike Johnson', 21, 'A', 90.0)
                ]
                
                for student in sample_students:
                    cursor.execute('''
                        INSERT INTO students (roll_no, name, age, grade, marks)
                        VALUES (?, ?, ?, ?, ?)
                    ''', student)
                
                conn.commit()
                print("Students table created with sample data")
            else:
                print("Students table already exists")
            
            conn.close()
            return True
            
        except Exception as e:
            print(f"Database initialization error: {e}")
            return False
    
    @staticmethod
    def get_students():
        """Get all students from database"""
        try:
            StudentAPIHandler.initialize_database()  # Ensure database exists
            conn = StudentAPIHandler.get_db_connection()
            if not conn:
                return []
                
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM students")
            students = cursor.fetchall()
            conn.close()
            
            student_list = []
            for student in students:
                student_list.append({
                    'id': student[0],
                    'roll_no': student[1],
                    'name': student[2],
                    'age': student[3],
                    'grade': student[4],
                    'marks': student[5]
                })
            print(f"Retrieved {len(student_list)} students from database")
            return student_list
        except Exception as e:
            print(f"Error getting students: {e}")
            return []
    
    @staticmethod
    def add_student(data):
        """Add a new student to database"""
        try:
            conn = StudentAPIHandler.get_db_connection()
            if not conn:
                return False
                
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO students (roll_no, name, age, grade, marks)
                VALUES (?, ?, ?, ?, ?)
            ''', (data['roll_no'], data['name'], data['age'], data['grade'], data['marks']))
            
            conn.commit()
            conn.close()
            print(f"Student added: {data['name']} (Roll No: {data['roll_no']})")
            return True
        except Exception as e:
            print(f"Error adding student: {e}")
            return False
    
    @staticmethod
    def delete_student(roll_no):
        """Delete a student from database"""
        try:
            conn = StudentAPIHandler.get_db_connection()
            if not conn:
                return False
                
            cursor = conn.cursor()
            
            cursor.execute('DELETE FROM students WHERE roll_no = ?', (roll_no,))
            
            conn.commit()
            conn.close()
            print(f"Student deleted: Roll No {roll_no}")
            return True
        except Exception as e:
            print(f"Error deleting student: {e}")
            return False
    
    @staticmethod
    def update_student(roll_no, data):
        """Update a student in database"""
        try:
            conn = StudentAPIHandler.get_db_connection()
            if not conn:
                return False
                
            cursor = conn.cursor()
            
            cursor.execute('''
                UPDATE students 
                SET name = ?, age = ?, grade = ?, marks = ?
                WHERE roll_no = ?
            ''', (data['name'], data['age'], data['grade'], data['marks'], roll_no))
            
            conn.commit()
            conn.close()
            print(f"Student updated: {data['name']} (Roll No: {roll_no})")
            return True
        except Exception as e:
            print(f"Error updating student: {e}")
            return False

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed_path = urlparse(self.path)
        
        if parsed_path.path == '/api/students':
            self.handle_get_students()
        elif parsed_path.path.startswith('/api/students/'):
            # Extract roll number from path like /api/students/101
            try:
                roll_no = int(parsed_path.path.split('/')[-1])
                self.handle_get_student(roll_no)
            except ValueError:
                self.send_error(400, "Invalid roll number")
        else:
            # Serve static files from frontend directory
            if self.path == '/':
                self.path = '/frontend/index.html'
            else:
                self.path = '/frontend' + self.path
            
            try:
                super().do_GET()
            except Exception as e:
                print(f"Error serving file: {e}")
                self.send_error(404)
    
    def do_POST(self):
        if self.path == '/api/students':
            self.handle_post_students()
        else:
            self.send_error(404)
    
    def do_PUT(self):
        if self.path.startswith('/api/students/'):
            try:
                roll_no = int(self.path.split('/')[-1])
                self.handle_put_student(roll_no)
            except ValueError:
                self.send_error(400, "Invalid roll number")
        else:
            self.send_error(404)
    
    def do_DELETE(self):
        if self.path.startswith('/api/students/'):
            try:
                roll_no = int(self.path.split('/')[-1])
                self.handle_delete_student(roll_no)
            except ValueError:
                self.send_error(400, "Invalid roll number")
        else:
            self.send_error(404)
    
    def handle_get_students(self):
        """Handle GET request for all students"""
        students = StudentAPIHandler.get_students()
        self.send_json_response(200, students)
    
    def handle_get_student(self, roll_no):
        """Handle GET request for a specific student"""
        students = StudentAPIHandler.get_students()
        student = next((s for s in students if s['roll_no'] == roll_no), None)
        
        if student:
            self.send_json_response(200, student)
        else:
            self.send_json_response(404, {'error': 'Student not found'})
    
    def handle_post_students(self):
        """Handle POST request to add a new student"""
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode())
            
            # Validate required fields
            required_fields = ['roll_no', 'name', 'age', 'marks']
            for field in required_fields:
                if field not in data:
                    self.send_json_response(400, {'error': f'Missing field: {field}'})
                    return
            
            # Calculate grade
            marks = float(data['marks'])
            if marks >= 90: data['grade'] = 'A'
            elif marks >= 75: data['grade'] = 'B'
            elif marks >= 60: data['grade'] = 'C'
            elif marks >= 40: data['grade'] = 'D'
            else: data['grade'] = 'F'
            
            success = StudentAPIHandler.add_student(data)
            
            if success:
                self.send_json_response(201, {'success': True, 'message': 'Student added successfully'})
            else:
                self.send_json_response(500, {'error': 'Failed to add student'})
                
        except json.JSONDecodeError:
            self.send_json_response(400, {'error': 'Invalid JSON'})
        except Exception as e:
            self.send_json_response(500, {'error': str(e)})
    
    def handle_put_student(self, roll_no):
        """Handle PUT request to update a student"""
        content_length = int(self.headers['Content-Length'])
        put_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(put_data.decode())
            
            # Calculate grade
            marks = float(data['marks'])
            if marks >= 90: data['grade'] = 'A'
            elif marks >= 75: data['grade'] = 'B'
            elif marks >= 60: data['grade'] = 'C'
            elif marks >= 40: data['grade'] = 'D'
            else: data['grade'] = 'F'
            
            success = StudentAPIHandler.update_student(roll_no, data)
            
            if success:
                self.send_json_response(200, {'success': True, 'message': 'Student updated successfully'})
            else:
                self.send_json_response(500, {'error': 'Failed to update student'})
                
        except json.JSONDecodeError:
            self.send_json_response(400, {'error': 'Invalid JSON'})
        except Exception as e:
            self.send_json_response(500, {'error': str(e)})
    
    def handle_delete_student(self, roll_no):
        """Handle DELETE request to remove a student"""
        success = StudentAPIHandler.delete_student(roll_no)
        
        if success:
            self.send_json_response(200, {'success': True, 'message': 'Student deleted successfully'})
        else:
            self.send_json_response(500, {'error': 'Failed to delete student'})
    
    def send_json_response(self, status_code, data):
        """Helper method to send JSON responses"""
        self.send_response(status_code)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
    
    def do_OPTIONS(self):
        """Handle OPTIONS requests for CORS"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

def run_server():
    # Change to project root directory
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    
    print("🚀 Starting Student Management System Server...")
    print(f"📁 Project root: {os.getcwd()}")
    
    # Initialize database
    print("🔧 Initializing database...")
    if StudentAPIHandler.initialize_database():
        print("✅ Database initialized successfully")
    else:
        print("❌ Database initialization failed")
    
    # Create frontend directory if it doesn't exist
    if not os.path.exists('frontend'):
        os.makedirs('frontend')
        print("📁 Created frontend directory")
    
    with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
        print(f"🌐 Server running at http://localhost:{PORT}")
        print("🎓 Student Management System Web Interface is ready!")
        print("⏹️  Press Ctrl+C to stop the server")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Server stopped")

if __name__ == "__main__":
    run_server()