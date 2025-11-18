#ifndef STUDENT_OPERATIONS_H
#define STUDENT_OPERATIONS_H

typedef struct Student {
    int id;
    int roll_no;
    char name[100];
    int age;
    char grade;
    float marks;
    struct Student* next;
} Student;

// Linked list operations
void add_student(Student** head, int roll_no, char* name, int age, float marks);
Student* search_student(Student* head, int roll_no);
void display_all_students(Student* head);
void delete_student(Student** head, int roll_no);
void update_student(Student* head, int roll_no, char* name, int age, float marks);
void free_list(Student** head);
char calculate_grade(float marks);

// JSON conversion (for web communication)
char* students_to_json(Student* head);
Student* json_to_student(const char* json);

#endif