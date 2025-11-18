#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include "student_operations.h"

char calculate_grade(float marks) {
    if (marks >= 90) return 'A';
    else if (marks >= 75) return 'B';
    else if (marks >= 60) return 'C';
    else if (marks >= 40) return 'D';
    else return 'F';
}

void add_student(Student** head, int roll_no, char* name, int age, float marks) {
    Student* new_student = (Student*)malloc(sizeof(Student));
    new_student->roll_no = roll_no;
    strcpy(new_student->name, name);
    new_student->age = age;
    new_student->marks = marks;
    new_student->grade = calculate_grade(marks);
    new_student->next = *head;
    *head = new_student;
}

Student* search_student(Student* head, int roll_no) {
    Student* current = head;
    while (current != NULL) {
        if (current->roll_no == roll_no) {
            return current;
        }
        current = current->next;
    }
    return NULL;
}

void display_all_students(Student* head) {
    Student* current = head;
    printf("\n%-10s %-20s %-5s %-8s %-6s\n", 
           "Roll No", "Name", "Age", "Marks", "Grade");
    printf("-------------------------------------------------\n");
    
    while (current != NULL) {
        printf("%-10d %-20s %-5d %-8.2f %-6c\n", 
               current->roll_no, current->name, current->age, 
               current->marks, current->grade);
        current = current->next;
    }
}

void delete_student(Student** head, int roll_no) {
    Student *current = *head, *prev = NULL;
    
    while (current != NULL && current->roll_no != roll_no) {
        prev = current;
        current = current->next;
    }
    
    if (current == NULL) return;
    
    if (prev == NULL) {
        *head = current->next;
    } else {
        prev->next = current->next;
    }
    
    free(current);
}

void update_student(Student* head, int roll_no, char* name, int age, float marks) {
    Student* student = search_student(head, roll_no);
    if (student) {
        strcpy(student->name, name);
        student->age = age;
        student->marks = marks;
        student->grade = calculate_grade(marks);
    }
}

void free_list(Student** head) {
    Student* current = *head;
    while (current != NULL) {
        Student* temp = current;
        current = current->next;
        free(temp);
    }
    *head = NULL;
}

// Simple JSON conversion for web communication
char* students_to_json(Student* head) {
    // This is a simplified version - in real project, use a proper JSON library
    char* json = (char*)malloc(4096);
    strcpy(json, "{\"students\":[");
    
    Student* current = head;
    int first = 1;
    
    while (current != NULL) {
        if (!first) {
            strcat(json, ",");
        }
        
        char student_json[256];
        sprintf(student_json, 
                "{\"roll_no\":%d,\"name\":\"%s\",\"age\":%d,\"marks\":%.2f,\"grade\":\"%c\"}",
                current->roll_no, current->name, current->age, current->marks, current->grade);
        
        strcat(json, student_json);
        first = 0;
        current = current->next;
    }
    
    strcat(json, "]}");
    return json;
}