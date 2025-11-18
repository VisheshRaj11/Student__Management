import sqlite3
import os

def create_database():
    # Remove existing database file if it exists
    if os.path.exists('student_db.db'):
        os.remove('student_db.db')
        print("Removed old database file")
    
    # Connect to SQLite database (creates if not exists)
    conn = sqlite3.connect('student_db.db')
    cursor = conn.cursor()
    
    print("Creating students table...")
    
    # Create students table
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
        (103, 'Mike Johnson', 21, 'A', 90.0),
        (104, 'Sarah Wilson', 20, 'C', 65.5),
        (105, 'David Brown', 22, 'B', 78.0)
    ]
    
    print("Inserting sample data...")
    
    for student in sample_students:
        cursor.execute('''
            INSERT INTO students (roll_no, name, age, grade, marks)
            VALUES (?, ?, ?, ?, ?)
        ''', student)
    
    conn.commit()
    
    # Verify the table was created and data was inserted
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='students'")
    table_exists = cursor.fetchone()
    
    cursor.execute("SELECT COUNT(*) FROM students")
    count = cursor.fetchone()[0]
    
    cursor.execute("SELECT * FROM students")
    students = cursor.fetchall()
    
    conn.close()
    
    print("\n✅ Database creation results:")
    print(f"   - Table 'students' exists: {table_exists is not None}")
    print(f"   - Number of students inserted: {count}")
    print(f"   - Database file created: {os.path.abspath('student_db.db')}")
    
    if students:
        print("\n📊 Sample students in database:")
        for student in students:
            print(f"   - ID: {student[0]}, Roll No: {student[1]}, Name: {student[2]}, Age: {student[3]}, Grade: {student[4]}, Marks: {student[5]}")

if __name__ == "__main__":
    create_database()