CC = gcc
CFLAGS = -Wall -g
LIBS = -lsqlite3
SRC = main.c student_operations.c database.c
OBJ = $(SRC:.c=.o)
TARGET = student_management

$(TARGET): $(OBJ)
	$(CC) $(CFLAGS) -o $(TARGET) $(OBJ) $(LIBS)

%.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f $(OBJ) $(TARGET)

run: $(TARGET)
	./$(TARGET)

.PHONY: clean run