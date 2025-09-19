// app/(app)/home.tsx

import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet,
  ActivityIndicator, Alert, SafeAreaView, Platform, Modal
} from 'react-native';
import {
  collection, addDoc, onSnapshot, query, where, Timestamp,
  deleteDoc, doc, updateDoc
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../../src/services/firebaseConfig';
import { useTheme } from '../../src/context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

// Importando nossos componentes e serviços
import { fetchQuote } from '../../src/api/quotes';
import TaskItem, { Task } from '../../src/components/TaskItem';
import ThemeToggleButton from '../../src/components/ThemeToggleButton';
import LanguageSwitcher from '../../src/components/LanguageSwitcher';
import { registerForPushNotificationsAsync, scheduleTaskNotification, cancelNotification } from '../../src/services/notificationService';

export default function HomeScreen() {
  // --- Estados da Tela ---
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Estados para o Modal (Adicionar/Editar) e Date Picker ---
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  // --- Hooks de Contexto e Navegação ---
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const user = auth.currentUser;

  // --- TanStack Query para a Citação ---
  const { data: quote, isLoading: isQuoteLoading } = useQuery({ queryKey: ['quote'], queryFn: fetchQuote });

  // --- Efeitos ---
  useEffect(() => {
    registerForPushNotificationsAsync(); // Pede permissão para notificações

    // Listener em tempo real para as tarefas do Firestore
    if (!user) return;
    const q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData: Task[] = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Task[];
      setTasks(tasksData.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)));
      setLoading(false);
    });
    return () => unsubscribe(); // Limpa o listener ao sair
  }, [user]);

  // --- Funções do Modal ---
  const openModal = (mode: 'add' | 'edit', task?: Task) => {
    setModalMode(mode);
    if (mode === 'edit' && task) {
      setCurrentTask(task);
      setTaskTitle(task.title);
      setTaskDate(task.dueDate ? task.dueDate.toDate() : new Date());
    } else { // Modo 'add'
      setCurrentTask(null);
      setTaskTitle('');
      setTaskDate(new Date());
    }
    setIsModalVisible(true);
  };
  
  const closeModal = () => {
    setIsModalVisible(false);
    setShowPicker(false); // Garante que o seletor de data feche junto
  };

  const handleSaveTask = async () => {
    if (taskTitle.trim() === '' || !user) {
      Alert.alert("Atenção", "O título da tarefa é obrigatório.");
      return;
    }
    
    try {
      const taskData = {
        title: taskTitle.trim(),
        dueDate: Timestamp.fromDate(taskDate),
        updatedAt: Timestamp.now(),
      };

      if (modalMode === 'add') {
        const docData = { ...taskData, userId: user.uid, completed: false, createdAt: Timestamp.now() };
        const docRef = await addDoc(collection(db, 'tasks'), docData);
        scheduleTaskNotification({ id: docRef.id, title: taskData.title, dueDate: taskDate });
      } else if (modalMode === 'edit' && currentTask) {
        const taskRef = doc(db, 'tasks', currentTask.id);
        await updateDoc(taskRef, taskData);
        scheduleTaskNotification({ id: currentTask.id, title: taskData.title, dueDate: taskDate });
      }
      
      // A chamada para fechar o modal agora acontece aqui, APÓS o sucesso da operação.
      closeModal();
      
    } catch (error) {
      console.error("Erro ao salvar tarefa:", error);
      Alert.alert("Erro", "Não foi possível salvar a tarefa.");
    }
  };

  const onChangeDate = (_event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || taskDate;
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    setTaskDate(currentDate);
  };

  // --- Funções das Tarefas ---
  const handleToggleComplete = async (task: Task) => {
    const taskRef = doc(db, 'tasks', task.id);
    await updateDoc(taskRef, { completed: !task.completed, updatedAt: Timestamp.now() });
    if (task.completed === false && task.dueDate) { // Se estava incompleta e vai ser completada
      cancelNotification(task.id);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    Alert.alert(t('common.delete'), 'Você tem certeza?', [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive',
        onPress: async () => {
          await deleteDoc(doc(db, 'tasks', taskId));
          cancelNotification(taskId);
        },
      },
    ]);
  };
  
  const handleLogout = async () => {
    await signOut(auth);
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.welcomeText, { color: colors.text }]}>{t('home.welcome')}, {user?.email?.split('@')[0]}</Text>
        <TouchableOpacity onPress={handleLogout}><Ionicons name="log-out-outline" size={28} color={colors.text} /></TouchableOpacity>
      </View>
      <View style={styles.quoteContainer}>
        {isQuoteLoading ? <ActivityIndicator color={colors.text} /> : (<Text style={[styles.quoteText, { color: colors.text }]}>"{quote?.content}"</Text>)}
      </View>
      
      {loading ? <ActivityIndicator size="large" color={colors.text} /> : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TaskItem task={item} onToggleComplete={handleToggleComplete} onDelete={handleDeleteTask} onEdit={() => openModal('edit', item)} />}
          ListEmptyComponent={<Text style={[styles.listEmptyText, { color: colors.text }]}>{t('home.noTasks')}</Text>}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 150 }} // Espaço para o botão FAB
        />
      )}

      {/* --- MODAL DE ADICIONAR/EDITAR (COM TRADUÇÃO) --- */}
      <Modal visible={isModalVisible} transparent={true} animationType="fade" onRequestClose={closeModal}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.inputBackground }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {modalMode === 'add' ? t('modal.addTaskTitle') : t('modal.editTaskTitle')}
            </Text>
            <TextInput placeholder={t('modal.placeholder')} value={taskTitle} onChangeText={setTaskTitle} style={[styles.input, { backgroundColor: colors.background, color: colors.text }]} placeholderTextColor="#888" />
            <TouchableOpacity onPress={() => setShowPicker(true)} style={[styles.dateButton, {backgroundColor: colors.background}]}>
              <Ionicons name="calendar-outline" size={20} color="#888" style={{marginRight: 10}} />
              <Text style={{ color: '#888' }}>{taskDate.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</Text>
            </TouchableOpacity>
            {showPicker && (<DateTimePicker mode="datetime" display="default" value={taskDate} onChange={onChangeDate} />)}
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={closeModal}><Text style={styles.modalButtonTextCancel}>{t('modal.cancel')}</Text></TouchableOpacity>
              <TouchableOpacity onPress={handleSaveTask}><Text style={styles.modalButtonTextSave}>{t('modal.save')}</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Botão Flutuante (FAB) para adicionar tarefa */}
      <TouchableOpacity style={[styles.fab, { backgroundColor: colors.button }]} onPress={() => openModal('add')}>
        <Ionicons name="add" size={32} color={colors.buttonText} />
      </TouchableOpacity>
      
      <View style={[styles.controlsContainer, { borderTopColor: colors.inputBackground }]}>
        <ThemeToggleButton />
        <LanguageSwitcher />
      </View>
    </SafeAreaView>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 },
  welcomeText: { fontSize: 22, fontWeight: 'bold' },
  quoteContainer: { padding: 15, marginHorizontal: 20, marginBottom: 10, borderRadius: 10, alignItems: 'center', minHeight: 60, justifyContent: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#888' },
  quoteText: { fontStyle: 'italic', textAlign: 'center' },
  listEmptyText: { textAlign: 'center', marginTop: 50, fontSize: 16 },
  fab: { position: 'absolute', bottom: 90, right: 20, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  controlsContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1 },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalContent: { width: '90%', padding: 20, borderRadius: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { width: '100%', height: 50, borderRadius: 10, paddingHorizontal: 15, fontSize: 16, marginBottom: 10 },
  dateButton: { height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 10, marginBottom: 20, borderWidth: 1, borderColor: '#555' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalButtonTextCancel: { color: 'red', fontWeight: 'bold', fontSize: 16 },
  modalButtonTextSave: { color: 'green', fontWeight: 'bold', fontSize: 16 },
});