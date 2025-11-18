#include <stdio.h>
#include <stdlib.h>
#include <string.h>
// Remove sqlite3.h include
#include "student_operations.h"
// #include "database.h"

// Global linked list head
Student* head = NULL;

void display_menu() {
    printf("\n=== STUDENT RECORD MANAGEMENT SYSTEM ===\n");
    printf("1. Add Student\n");
    printf("2. Display All Students\n");
    printf("3. Search Student\n");
    printf("4. Update Student\n");
    printf("5. Delete Student\n");
    printf("6. Export to JSON\n");
    printf("7. Exit\n");
    printf("Choose an option: ");
}

int main() {
    // Initialize database and load data
    if (!initialize_database()) {
        printf("Failed to initialize database!\n");
        return 1;
    }
    
    if (!load_students_from_db(&head)) {
        printf("Failed to load students from database!\n");
        return 1;
    }
    
    printf("Database initialized successfully!\n");
    
    int choice;
    do {
        display_menu();
        scanf("%d", &choice);
        
        switch(choice) {
            case 1: {
                int roll_no, age;
                float marks;
                char name[100];
                
                printf("Enter Roll No: "); scanf("%d", &roll_no);
                printf("Enter Name: "); scanf(" %[^\n]", name);
                printf("Enter Age: "); scanf("%d", &age);
                printf("Enter Marks: "); scanf("%f", &marks);
                
                // Add to linked list
                Student* new_student = (Student*)malloc(sizeof(Student));
                new_student->roll_no = roll_no;
                strcpy(new_student->name, name);
                new_student->age = age;
                new_student->marks = marks;
                
                // Calculate grade
                if (marks >= 90) new_student->grade = 'A';
                else if (marks >= 75) new_student->grade = 'B';
                else if (marks >= 60) new_student->grade = 'C';
                else if (marks >= 40) new_student->grade = 'D';
                else new_student->grade = 'F';
                
                new_student->next = head;
                head = new_student;
                
                // Save to database
                if (save_student_to_db(new_student)) {
                    printf("Student added successfully!\n");
                } else {
                    printf("Failed to add student to database!\n");
                }
                break;
            }
            case 2: {
                if (head == NULL) {
                    printf("No students in record!\n");
                } else {
                    printf("\n%-10s %-20s %-5s %-8s %-6s\n", 
                           "Roll No", "Name", "Age", "Marks", "Grade");
                    printf("-------------------------------------------------\n");
                    
                    Student* current = head;
                    while (current != NULL) {
                        printf("%-10d %-20s %-5d %-8.2f %-6c\n", 
                               current->roll_no, current->name, current->age, 
                               current->marks, current->grade);
                        current = current->next;
                    }
                }
                break;
            }
            case 3: {
                int roll_no;
                printf("Enter Roll No to search: ");
                scanf("%d", &roll_no);
                
                Student* found = NULL;
                Student* current = head;
                while (current != NULL) {
                    if (current->roll_no == roll_no) {
                        found = current;
                        break;
                    }
                    current = current->next;
                }
                
                if (found) {
                    printf("\nStudent Found:\n");
                    printf("Roll No: %d\n", found->roll_no);
                    printf("Name: %s\n", found->name);
                    printf("Age: %d\n", found->age);
                    printf("Marks: %.2f\n", found->marks);
                    printf("Grade: %c\n", found->grade);
                } else {
                    printf("Student not found!\n");
                }
                break;
            }
            case 4: {
                int roll_no, age;
                float marks;
                char name[100];
                
                printf("Enter Roll No to update: ");
                scanf("%d", &roll_no);
                
                Student* student = NULL;
                Student* current = head;
                while (current != NULL) {
                    if (current->roll_no == roll_no) {
                        student = current;
                        break;
                    }
                    current = current->next;
                }
                
                if (student) {
                    printf("Enter new Name: "); scanf(" %[^\n]", name);
                    printf("Enter new Age: "); scanf("%d", &age);
                    printf("Enter new Marks: "); scanf("%f", &marks);
                    
                    strcpy(student->name, name);
                    student->age = age;
                    student->marks = marks;
                    
                    // Recalculate grade
                    if (marks >= 90) student->grade = 'A';
                    else if (marks >= 75) student->grade = 'B';
                    else if (marks >= 60) student->grade = 'C';
                    else if (marks >= 40) student->grade = 'D';
                    else student->grade = 'F';
                    
                    if (update_student_in_db(student)) {
                        printf("Student updated successfully!\n");
                    } else {
                        printf("Failed to update student in database!\n");
                    }
                } else {
                    printf("Student not found!\n");
                }
                break;
            }
            case 5: {
                int roll_no;
                printf("Enter Roll No to delete: ");
                scanf("%d", &roll_no);
                
                Student *current = head, *prev = NULL;
                int found = 0;
                
                while (current != NULL) {
                    if (current->roll_no == roll_no) {
                        if (prev == NULL) {
                            head = current->next;
                        } else {
                            prev->next = current->next;
                        }
                        free(current);
                        found = 1;
                        break;
                    }
                    prev = current;
                    current = current->next;
                }
                
                if (found) {
                    if (delete_student_from_db(roll_no)) {
                        printf("Student deleted successfully!\n");
                    } else {
                        printf("Failed to delete student from database!\n");
                    }
                } else {
                    printf("Student not found!\n");
                }
                break;
            }
            case 6: {
                printf("JSON Export feature would be here\n");
                break;
            }
            case 7:
                printf("Goodbye!\n");
                break;
            default:
                printf("Invalid choice!\n");
        }
    } while(choice != 7);
    
    // Free linked list memory
    Student* current = head;
    while (current != NULL) {
        Student* temp = current;
        current = current->next;
        free(temp);
    }
    
    return 0;
}