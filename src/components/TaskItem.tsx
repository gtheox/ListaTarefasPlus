// src/components/TaskItem.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Timestamp } from 'firebase/firestore';
import { useTheme } from '../context/ThemeContext';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Timestamp;
  dueDate?: Timestamp;
}

interface TaskItemProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

// MUDANÇA 1: Adicionamos 'isCompleted' como um parâmetro da função.
const getDueDateInfo = (dueDate?: Timestamp, isCompleted?: boolean) => {
  if (!dueDate) return { text: '', color: 'gray' };

  const date = dueDate.toDate();
  const now = new Date();
  
  const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // MUDANÇA 2: Usamos o parâmetro 'isCompleted' aqui, em vez de 'task.completed'.
  const isOverdue = date < now && !isCompleted;
  
  let color = '#888';
  if (dateDay.getTime() === todayDay.getTime() && !isCompleted) {
    color = '#FFA500';
  }
  if (isOverdue) {
    color = '#ff453a';
  }

  const formattedDate = date.toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  return { text: `Vence ${formattedDate}`, color };
};

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleComplete, onDelete, onEdit }) => {
  const { colors } = useTheme();
  // MUDANÇA 3: Passamos 'task.completed' ao chamar a função.
  const dueDateInfo = getDueDateInfo(task.dueDate, task.completed);

  return (
    <View style={[styles.card, { backgroundColor: colors.inputBackground }]}>
      <View style={styles.taskContent}>
        <TouchableOpacity onPress={() => onToggleComplete(task)}>
          <Ionicons
            name={task.completed ? 'checkbox' : 'checkbox-outline'}
            size={28}
            color={task.completed ? 'green' : colors.button}
          />
        </TouchableOpacity>
        <View style={styles.textContainer}>
          <Text style={[styles.taskTitle, { color: colors.text, textDecorationLine: task.completed ? 'line-through' : 'none', opacity: task.completed ? 0.5 : 1 }]}>
            {task.title}
          </Text>
          {dueDateInfo.text && (
            <Text style={[styles.dueDate, { color: dueDateInfo.color }]}>
              {dueDateInfo.text}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.actionsContainer}>
        <TouchableOpacity onPress={() => onEdit(task)} style={styles.actionButton}>
          <Ionicons name="pencil-outline" size={22} color="#007BFF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(task.id)} style={styles.actionButton}>
          <Ionicons name="trash-outline" size={22} color="#ff453a" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 10, padding: 15, marginBottom: 10, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22, shadowRadius: 2.22, elevation: 3,
  },
  taskContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  textContainer: { marginLeft: 15, flex: 1 },
  taskTitle: { fontSize: 16, fontWeight: '500' },
  dueDate: { fontSize: 12, marginTop: 4 },
  actionsContainer: { flexDirection: 'row' },
  actionButton: { marginLeft: 15 }
});

export default TaskItem;